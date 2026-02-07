"""
PDF Extraction Service using PyMuPDF
Extracts text, images, and metadata from real estate project PDFs
"""

import fitz  # PyMuPDF
import re
import json
from typing import Dict, List, Optional, Any
from dataclasses import dataclass, asdict
import base64
from io import BytesIO
from PIL import Image


@dataclass
class ProjectData:
    """Structure for extracted project data"""
    # Overview
    project_name: str = ""
    rera_id: str = ""
    possession_date: str = ""
    listing_type: str = "Project (Multiple Units)"
    construction_status: str = ""
    property_type: str = ""
    
    # Project Details
    total_land_area: str = ""
    total_towers: str = ""
    total_units: str = ""
    basement_area: str = ""
    floor_count: str = ""
    
    # Location
    property_address: str = ""
    street_address: str = ""
    city: str = ""
    state: str = ""
    zipcode: str = ""
    latitude: float = 0.0
    longitude: float = 0.0
    
    # Builder
    builder_name: str = ""
    builder_gst: str = ""
    builder_address: str = ""
    builder_email: str = ""
    builder_phone: str = ""
    
    # Units
    unit_configs: List[Dict[str, Any]] = None
    
    # Amenities
    amenities: List[str] = None
    
    # Media
    images: List[str] = None  # base64 encoded images
    
    # Pricing
    pricing_details: List[Dict[str, Any]] = None
    
    # Description
    description: str = ""
    
    def __post_init__(self):
        if self.unit_configs is None:
            self.unit_configs = []
        if self.amenities is None:
            self.amenities = []
        if self.images is None:
            self.images = []
        if self.pricing_details is None:
            self.pricing_details = []


class PDFExtractor:
    """Extract data from real estate project PDFs"""
    
    # Common amenities to search for
    COMMON_AMENITIES = [
        'swimming pool', 'pool', 'gymnasium', 'gym', 'fitness center',
        'clubhouse', 'club house', 'security', '24/7 security', '24x7 security',
        'children play area', "children's play area", 'kids play area',
        'parking', 'car parking', 'covered parking',
        'garden', 'landscaped garden', 'green area',
        'elevator', 'lift', 'power backup', 'generator',
        'intercom', 'cctv', 'jogging track', 'walking track',
        'tennis court', 'badminton court', 'basketball court',
        'meditation area', 'yoga center', 'spa', 'sauna',
        'multipurpose hall', 'banquet hall', 'party hall',
        'library', 'reading room', 'indoor games', 'outdoor games',
        'amphitheater', 'senior citizen area', 'pet park',
        'water harvesting', 'solar panels', 'ev charging'
    ]
    
    # Unit type patterns
    UNIT_PATTERNS = [
        r'(\d+)\s*bhk',
        r'(\d+)\s*bedroom',
        r'studio',
        r'penthouse',
        r'duplex',
        r'villa'
    ]
    
    def __init__(self, pdf_path: str):
        self.pdf_path = pdf_path
        self.doc = fitz.open(pdf_path)
        self.text_content = ""
        self.project_data = ProjectData()
        
    def extract_all_text(self) -> str:
        """Extract all text from PDF"""
        text_parts = []
        for page_num in range(len(self.doc)):
            page = self.doc[page_num]
            text_parts.append(page.get_text())
        
        self.text_content = "\n".join(text_parts)
        return self.text_content
    
    def extract_images(self, max_images: int = 10) -> List[str]:
        """Extract images from PDF and convert to base64"""
        images = []
        image_count = 0
        
        for page_num in range(len(self.doc)):
            if image_count >= max_images:
                break
                
            page = self.doc[page_num]
            image_list = page.get_images()
            
            for img_index, img in enumerate(image_list):
                if image_count >= max_images:
                    break
                    
                try:
                    xref = img[0]
                    base_image = self.doc.extract_image(xref)
                    image_bytes = base_image["image"]
                    
                    # Convert to PIL Image
                    pil_image = Image.open(BytesIO(image_bytes))
                    
                    # Resize if too large
                    max_size = (800, 600)
                    pil_image.thumbnail(max_size, Image.Resampling.LANCZOS)
                    
                    # Convert to base64
                    buffered = BytesIO()
                    pil_image.save(buffered, format="JPEG", quality=85)
                    img_str = base64.b64encode(buffered.getvalue()).decode()
                    
                    images.append(f"data:image/jpeg;base64,{img_str}")
                    image_count += 1
                    
                except Exception as e:
                    print(f"Error extracting image {img_index} from page {page_num}: {e}")
                    continue
        
        return images
    
    def extract_rera_id(self) -> str:
        """Extract RERA registration ID"""
        patterns = [
            r'RERA[:\s]+([A-Z0-9]+)',
            r'Registration\s+(?:No|Number)[:\s]+([A-Z0-9]+)',
            r'RERA\s+Registration[:\s]+([A-Z0-9]+)',
            r'P\d{10,}',  # Common RERA format
        ]
        
        for pattern in patterns:
            match = re.search(pattern, self.text_content, re.IGNORECASE)
            if match:
                return match.group(1) if len(match.groups()) > 0 else match.group(0)
        
        return ""
    
    def extract_possession_date(self) -> str:
        """Extract possession/completion date"""
        patterns = [
            r'Possession[:\s]+([A-Za-z]+\s+\d{4})',
            r'Completion[:\s]+([A-Za-z]+\s+\d{4})',
            r'Ready\s+by[:\s]+([A-Za-z]+\s+\d{4})',
            r'Expected\s+Completion[:\s]+([A-Za-z]+\s+\d{4})',
        ]
        
        for pattern in patterns:
            match = re.search(pattern, self.text_content, re.IGNORECASE)
            if match:
                return match.group(1)
        
        return ""
    
    def extract_builder_info(self) -> Dict[str, str]:
        """Extract builder/developer information"""
        builder_info = {
            'name': '',
            'gst': '',
            'address': '',
            'email': '',
            'phone': ''
        }
        
        # Builder name patterns
        name_patterns = [
            r'(?:Developer|Builder)[:\s]+([A-Za-z\s&.]+(?:Ltd|LLP|Pvt|Private|Limited))',
            r'(?:Developed|Built)\s+by[:\s]+([A-Za-z\s&.]+(?:Ltd|LLP|Pvt|Private|Limited))',
        ]
        
        for pattern in name_patterns:
            match = re.search(pattern, self.text_content, re.IGNORECASE)
            if match:
                builder_info['name'] = match.group(1).strip()
                break
        
        # GST pattern
        gst_match = re.search(r'GST[:\s]+([0-9A-Z]{15})', self.text_content, re.IGNORECASE)
        if gst_match:
            builder_info['gst'] = gst_match.group(1)
        
        # Email pattern
        email_match = re.search(r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}', self.text_content)
        if email_match:
            builder_info['email'] = email_match.group(0)
        
        # Phone pattern
        phone_match = re.search(r'(?:Phone|Tel|Mobile|Contact)[:\s]+([+\d\s-]{10,})', self.text_content, re.IGNORECASE)
        if phone_match:
            builder_info['phone'] = phone_match.group(1).strip()
        
        return builder_info
    
    def extract_property_details(self) -> Dict[str, str]:
        """Extract property configuration details"""
        details = {}
        
        # Total units
        units_match = re.search(r'(?:Total\s+)?Units[:\s]+(\d+)', self.text_content, re.IGNORECASE)
        if units_match:
            details['total_units'] = units_match.group(1) + " Units"
        
        # Towers
        towers_match = re.search(r'(?:Total\s+)?Towers[:\s]+(\d+)', self.text_content, re.IGNORECASE)
        if towers_match:
            details['total_towers'] = towers_match.group(1) + " Towers"
        
        # Land area
        area_patterns = [
            r'(?:Land\s+Area|Plot\s+Area|Total\s+Area)[:\s]+([\d.]+\s*(?:Acres?|Sq\.?\s*(?:Ft|Meters?)|Hectares?))',
        ]
        for pattern in area_patterns:
            match = re.search(pattern, self.text_content, re.IGNORECASE)
            if match:
                details['total_land_area'] = match.group(1)
                break
        
        # Floors
        floors_match = re.search(r'(?:Floors?|Storeys?)[:\s]+(\d+)', self.text_content, re.IGNORECASE)
        if floors_match:
            details['floor_count'] = floors_match.group(1) + " Floors"
        
        return details
    
    def extract_unit_configurations(self) -> List[Dict[str, Any]]:
        """Extract unit type configurations"""
        unit_configs = []
        
        # Find all BHK mentions
        bhk_pattern = r'(\d+)\s*BHK[:\s]+(?:(\d+)\s*(?:Units?|Apartments?)|(\d+\s*-\s*\d+)\s*Sq\.?\s*Ft\.?)?'
        matches = re.finditer(bhk_pattern, self.text_content, re.IGNORECASE)
        
        for match in matches:
            bhk_type = match.group(1) + " BHK"
            unit_count = match.group(2) if match.group(2) else ""
            area = match.group(3) if match.group(3) else ""
            
            # Avoid duplicates
            if not any(config['type'] == bhk_type for config in unit_configs):
                unit_configs.append({
                    'type': bhk_type,
                    'count': unit_count,
                    'area': area
                })
        
        return unit_configs
    
    def extract_amenities(self) -> List[str]:
        """Extract amenities from PDF"""
        found_amenities = []
        text_lower = self.text_content.lower()
        
        for amenity in self.COMMON_AMENITIES:
            if amenity in text_lower:
                # Capitalize properly
                formatted = amenity.title()
                if formatted not in found_amenities:
                    found_amenities.append(formatted)
        
        return sorted(found_amenities)
    
    def extract_location(self) -> Dict[str, str]:
        """Extract location information"""
        location = {}
        
        # City patterns
        city_match = re.search(r'(?:City|Location)[:\s]+([A-Za-z\s]+)', self.text_content, re.IGNORECASE)
        if city_match:
            location['city'] = city_match.group(1).strip()
        
        # State
        state_match = re.search(r'(?:State)[:\s]+([A-Za-z\s]+)', self.text_content, re.IGNORECASE)
        if state_match:
            location['state'] = state_match.group(1).strip()
        
        # Pincode
        pincode_match = re.search(r'(?:Pincode|PIN|Zip)[:\s]+(\d{6})', self.text_content, re.IGNORECASE)
        if pincode_match:
            location['zipcode'] = pincode_match.group(1)
        
        return location
    
    def extract_pricing(self) -> List[Dict[str, Any]]:
        """Extract pricing information"""
        pricing = []
        
        # Price patterns
        price_pattern = r'(\d+\s*BHK)[:\s]+(?:₹|Rs\.?|INR)\s*([\d,]+(?:\.\d+)?)\s*(?:Lakhs?|Crores?|L|Cr)?'
        matches = re.finditer(price_pattern, self.text_content, re.IGNORECASE)
        
        for match in matches:
            unit_type = match.group(1)
            price = match.group(2)
            
            pricing.append({
                'unit_type': unit_type,
                'starting_price': price,
                'price_per_sqft': ''
            })
        
        return pricing
    
    def extract_description(self) -> str:
        """Extract or generate project description"""
        # Look for description sections
        desc_patterns = [
            r'(?:Description|About|Overview)[:\s]+(.{100,500})',
            r'(?:Project\s+Description)[:\s]+(.{100,500})',
        ]
        
        for pattern in desc_patterns:
            match = re.search(pattern, self.text_content, re.IGNORECASE | re.DOTALL)
            if match:
                desc = match.group(1).strip()
                # Clean up
                desc = re.sub(r'\s+', ' ', desc)
                return desc[:500]  # Limit length
        
        return ""
    
    def process_pdf(self) -> Dict[str, Any]:
        """Main processing function - extracts all data"""
        print("Starting PDF extraction...")
        
        # Extract text
        self.extract_all_text()
        print(f"Extracted {len(self.text_content)} characters of text")
        
        # Extract images
        print("Extracting images...")
        self.project_data.images = self.extract_images(max_images=5)
        print(f"Extracted {len(self.project_data.images)} images")
        
        # Extract all fields
        print("Extracting project details...")
        self.project_data.rera_id = self.extract_rera_id()
        self.project_data.possession_date = self.extract_possession_date()
        
        builder_info = self.extract_builder_info()
        self.project_data.builder_name = builder_info['name']
        self.project_data.builder_gst = builder_info['gst']
        self.project_data.builder_email = builder_info['email']
        self.project_data.builder_phone = builder_info['phone']
        
        property_details = self.extract_property_details()
        self.project_data.total_units = property_details.get('total_units', '')
        self.project_data.total_towers = property_details.get('total_towers', '')
        self.project_data.total_land_area = property_details.get('total_land_area', '')
        self.project_data.floor_count = property_details.get('floor_count', '')
        
        location = self.extract_location()
        self.project_data.city = location.get('city', '')
        self.project_data.state = location.get('state', '')
        self.project_data.zipcode = location.get('zipcode', '')
        
        self.project_data.unit_configs = self.extract_unit_configurations()
        self.project_data.amenities = self.extract_amenities()
        self.project_data.pricing_details = self.extract_pricing()
        self.project_data.description = self.extract_description()
        
        # Set defaults
        if not self.project_data.construction_status:
            self.project_data.construction_status = "Under Construction"
        
        if not self.project_data.property_type:
            self.project_data.property_type = "Apartment"
        
        print("Extraction complete!")
        
        # Convert to dict
        return asdict(self.project_data)
    
    def close(self):
        """Close the PDF document"""
        if self.doc:
            self.doc.close()


# Flask API endpoint
if __name__ == "__main__":
    from flask import Flask, request, jsonify
    from flask_cors import CORS
    import os
    
    app = Flask(__name__)
    CORS(app)
    
    UPLOAD_FOLDER = '/tmp/pdf_uploads'
    os.makedirs(UPLOAD_FOLDER, exist_ok=True)
    
    @app.route('/api/upload-pdf', methods=['POST'])
    def upload_pdf():
        """Handle PDF upload and extraction"""
        try:
            if 'file' not in request.files:
                return jsonify({'error': 'No file provided'}), 400
            
            file = request.files['file']
            
            if file.filename == '':
                return jsonify({'error': 'No file selected'}), 400
            
            if not file.filename.endswith('.pdf'):
                return jsonify({'error': 'File must be a PDF'}), 400
            
            # Save file
            filename = f"{os.urandom(16).hex()}.pdf"
            filepath = os.path.join(UPLOAD_FOLDER, filename)
            file.save(filepath)
            
            # Extract data
            extractor = PDFExtractor(filepath)
            project_data = extractor.process_pdf()
            extractor.close()
            
            # Clean up
            os.remove(filepath)
            
            return jsonify({
                'success': True,
                'data': project_data
            })
            
        except Exception as e:
            return jsonify({
                'error': str(e),
                'success': False
            }), 500
    
    @app.route('/health', methods=['GET'])
    def health():
        return jsonify({'status': 'healthy'})
    
    print("PDF Extraction API starting on http://localhost:5000")
    app.run(host='0.0.0.0', port=5000, debug=True)