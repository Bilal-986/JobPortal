"""
Base provider class for job scrapers.
"""

from abc import ABC, abstractmethod
from typing import List, Optional
from datetime import datetime, timedelta
import time
import requests
from tenacity import retry, stop_after_attempt, wait_exponential
from .schemas import NormalizedJob


class BaseProvider(ABC):
    """Abstract base class for job providers."""
    
    def __init__(self, user_agent: str = None):
        self.user_agent = user_agent or "JobDashBot/1.0 (+contact@example.com)"
        self.session = requests.Session()
        self.session.headers.update({
            'User-Agent': self.user_agent,
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.5',
            'Accept-Encoding': 'gzip, deflate',
            'Connection': 'keep-alive',
        })

    @abstractmethod
    def search(self, query: str = None, location: str = None, days_back: int = 7) -> List[NormalizedJob]:
        """
        Search for jobs with given criteria.
        
        Args:
            query: Search query/keywords
            location: Location filter
            days_back: Number of days to look back
            
        Returns:
            List of normalized job postings
        """
        pass

    @abstractmethod
    def get_provider_name(self) -> str:
        """Return the provider name."""
        pass

    @abstractmethod
    def get_base_url(self) -> str:
        """Return the provider base URL."""
        pass

    def is_enabled(self) -> bool:
        """Check if this provider is enabled."""
        from django.conf import settings
        setting_name = f"ENABLE_PROVIDER_{self.get_provider_name().upper()}"
        return getattr(settings, setting_name, False)

    @retry(stop=stop_after_attempt(3), wait=wait_exponential(multiplier=1, min=4, max=10))
    def make_request(self, url: str, method: str = 'GET', **kwargs) -> requests.Response:
        """
        Make HTTP request with retry logic and polite delays.
        
        Args:
            url: URL to request
            method: HTTP method
            **kwargs: Additional request arguments
            
        Returns:
            Response object
        """
        # Add polite delay between requests
        time.sleep(1)
        
        response = self.session.request(method, url, **kwargs)
        response.raise_for_status()
        return response

    def parse_salary(self, salary_text: str) -> tuple[Optional[int], Optional[int], Optional[str]]:
        """
        Parse salary text into min, max, and currency.
        
        Args:
            salary_text: Raw salary text
            
        Returns:
            Tuple of (min_salary, max_salary, currency)
        """
        if not salary_text:
            return None, None, None
        
        salary_text = salary_text.lower().strip()
        
        # Currency mapping
        currency_map = {
            '$': 'USD',
            '€': 'EUR',
            '£': 'GBP',
            '₹': 'INR',
            '₨': 'PKR',
            'usd': 'USD',
            'eur': 'EUR',
            'gbp': 'GBP',
            'inr': 'INR',
            'pkr': 'PKR',
        }
        
        # Extract currency
        currency = None
        for symbol, curr in currency_map.items():
            if symbol in salary_text:
                currency = curr
                break
        
        # Extract numbers
        import re
        numbers = re.findall(r'\d+(?:,\d+)*(?:\.\d+)?', salary_text.replace(',', ''))
        
        if len(numbers) >= 2:
            try:
                min_salary = int(float(numbers[0]))
                max_salary = int(float(numbers[1]))
                return min_salary, max_salary, currency
            except (ValueError, IndexError):
                pass
        elif len(numbers) == 1:
            try:
                salary = int(float(numbers[0]))
                return salary, salary, currency
            except (ValueError, IndexError):
                pass
        
        return None, None, currency

    def extract_skills(self, text: str) -> List[str]:
        """
        Extract skills from text using keyword matching.
        
        Args:
            text: Text to extract skills from
            
        Returns:
            List of skill names
        """
        text = text.lower()
        
        # Common programming languages and technologies
        skills = [
            'python', 'javascript', 'java', 'c++', 'c#', 'php', 'ruby', 'go', 'rust',
            'react', 'angular', 'vue', 'node.js', 'django', 'flask', 'spring',
            'postgresql', 'mysql', 'mongodb', 'redis', 'elasticsearch',
            'docker', 'kubernetes', 'aws', 'azure', 'gcp', 'terraform',
            'machine learning', 'ai', 'data science', 'devops', 'ci/cd',
            'git', 'jenkins', 'ansible', 'puppet', 'chef',
            'html', 'css', 'sass', 'less', 'typescript', 'graphql', 'rest api',
            'microservices', 'serverless', 'lambda', 'kubernetes', 'docker',
            'agile', 'scrum', 'kanban', 'jira', 'confluence',
        ]
        
        found_skills = []
        for skill in skills:
            if skill in text:
                found_skills.append(skill)
        
        return found_skills

    def check_robots_txt(self, url: str) -> bool:
        """
        Check robots.txt for allowed/disallowed paths.
        
        Args:
            url: URL to check
            
        Returns:
            True if allowed, False if disallowed
        """
        try:
            from urllib.parse import urlparse
            parsed = urlparse(url)
            robots_url = f"{parsed.scheme}://{parsed.netloc}/robots.txt"
            
            response = self.make_request(robots_url)
            robots_content = response.text.lower()
            
            # Simple robots.txt parsing
            if 'disallow: /' in robots_content:
                return False
            
            return True
        except Exception:
            # If we can't check robots.txt, assume it's allowed
            return True 