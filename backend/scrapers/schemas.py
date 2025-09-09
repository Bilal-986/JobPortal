"""
Pydantic schemas for job data normalization.
"""

from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, HttpUrl, validator
import re
import hashlib


class NormalizedJob(BaseModel):
    """Normalized job posting data."""
    source: str
    external_id: str
    url: HttpUrl
    title: str
    company: str
    location_raw: Optional[str] = None
    salary_min: Optional[int] = None
    salary_max: Optional[int] = None
    currency: Optional[str] = None
    employment_type: Optional[str] = None
    experience_level: Optional[str] = None
    description: str
    posted_at: datetime
    skills: List[str] = []

    @validator('title')
    def clean_title(cls, v):
        """Clean and normalize job title."""
        return v.strip()

    @validator('company')
    def clean_company(cls, v):
        """Clean and normalize company name."""
        return v.strip()

    @validator('description')
    def clean_description(cls, v):
        """Clean job description."""
        # Remove excessive whitespace
        v = re.sub(r'\s+', ' ', v.strip())
        return v

    @validator('skills')
    def normalize_skills(cls, v):
        """Normalize skill names."""
        normalized = []
        for skill in v:
            if skill:
                # Convert to lowercase and remove extra spaces
                normalized_skill = re.sub(r'\s+', ' ', skill.strip().lower())
                if normalized_skill and normalized_skill not in normalized:
                    normalized.append(normalized_skill)
        return normalized

    @validator('employment_type')
    def normalize_employment_type(cls, v):
        """Normalize employment type."""
        if not v:
            return v
        
        v = v.lower().strip()
        mapping = {
            'full time': 'full-time',
            'full-time': 'full-time',
            'part time': 'part-time',
            'part-time': 'part-time',
            'contract': 'contract',
            'freelance': 'freelance',
            'internship': 'internship',
            'temporary': 'contract',
            'temp': 'contract',
        }
        return mapping.get(v, v)

    @validator('experience_level')
    def normalize_experience_level(cls, v):
        """Normalize experience level."""
        if not v:
            return v
        
        v = v.lower().strip()
        mapping = {
            'entry level': 'entry',
            'entry-level': 'entry',
            'entry': 'entry',
            'junior': 'junior',
            'mid level': 'mid',
            'mid-level': 'mid',
            'mid': 'mid',
            'senior': 'senior',
            'lead': 'lead',
            'executive': 'executive',
            'manager': 'lead',
            'director': 'executive',
        }
        return mapping.get(v, v)

    def _generate_fingerprint(self) -> str:
        """Generate a unique fingerprint for deduplication."""
        content = f"{self.title}{self.company}{self.external_id}{self.source}"
        return hashlib.sha256(content.encode()).hexdigest()

    def extract_role_key(self) -> str:
        """Extract normalized role key from title."""
        title = self.title.lower()
        
        # Common role mappings
        role_mappings = {
            'software engineer': 'software-engineer',
            'software developer': 'software-developer',
            'full stack': 'full-stack-developer',
            'frontend': 'frontend-developer',
            'backend': 'backend-developer',
            'data scientist': 'data-scientist',
            'data engineer': 'data-engineer',
            'machine learning': 'ml-engineer',
            'devops': 'devops-engineer',
            'product manager': 'product-manager',
            'ui/ux': 'ui-ux-designer',
            'ux designer': 'ui-ux-designer',
            'ui designer': 'ui-ux-designer',
            'python': 'python-developer',
            'react': 'react-developer',
            'javascript': 'javascript-developer',
            'java': 'java-developer',
            'node.js': 'nodejs-developer',
            'nodejs': 'nodejs-developer',
        }
        
        for pattern, role_key in role_mappings.items():
            if pattern in title:
                return role_key
        
        # Fallback: extract first meaningful word
        words = title.split()
        if words:
            return words[0].lower()
        
        return 'other' 