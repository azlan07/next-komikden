// API Testing utility for debugging network issues
import axios from 'axios';

const testConnection = async () => {
  console.log('🔍 Testing API connectivity...');
  
  // Test basic connectivity
  try {
    const response = await axios.get('https://api.shngm.io/v1/manga/list', {
      timeout: 5000,
      params: {
        page: 1,
        page_size: 1
      }
    });
    console.log('✅ Basic connectivity test passed');
    console.log('Response status:', response.status);
    console.log('Response headers:', response.headers);
    return true;
  } catch (error) {
    console.error('❌ Basic connectivity test failed:', error.message);
    console.error('Error code:', error.code);
    console.error('Error response:', error.response?.status);
    return false;
  }
};

const testAlternativeAPIs = async () => {
  console.log('🔄 Testing alternative approaches...');
  
  // Test with fetch API instead of axios
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    
    const response = await fetch('https://api.shngm.io/v1/manga/list?page=1&page_size=1', {
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'KomikDen/1.0.0'
      }
    });
    
    clearTimeout(timeoutId);
    
    if (response.ok) {
      const data = await response.json();
      console.log('✅ Fetch API test passed');
      console.log('Sample data:', data.data?.[0]?.title || 'No data');
      return true;
    } else {
      console.error('❌ Fetch API test failed:', response.status, response.statusText);
      return false;
    }
  } catch (error) {
    console.error('❌ Fetch API test failed:', error.message);
    return false;
  }
};

export { testConnection, testAlternativeAPIs };