// Debug script for testing comments API
async function testCommentsAPI(chapterId) {
  const encodedPath = `chapter%2F${chapterId}`;
  const url = `https://commento.shngm.io/api/comment?path=${encodedPath}&pageSize=10&page=1&lang=en&sortBy=insertedAt_desc`;
  
  console.log('Testing URL:', url);
  
  try {
    const res = await fetch(url);
    console.log('Status:', res.status, res.statusText);
    
    const data = await res.json();
    console.log('Response:', JSON.stringify(data, null, 2));
    
    // Test different path variations
    const alternatives = [
      `https://commento.shngm.io/api/comment?path=chapter/${chapterId}&pageSize=10&page=1&lang=en&sortBy=insertedAt_desc`,
      `https://commento.shngm.io/api/comment?path=${chapterId}&pageSize=10&page=1&lang=en&sortBy=insertedAt_desc`,
    ];
    
    for (const altUrl of alternatives) {
      console.log('\nTrying alternative:', altUrl);
      const altRes = await fetch(altUrl);
      console.log('Alt Status:', altRes.status);
      if (altRes.ok) {
        const altData = await altRes.json();
        console.log('Alt Response:', JSON.stringify(altData, null, 2));
      }
    }
  } catch (error) {
    console.error('Error:', error);
  }
}

// Export for use in browser console
window.testCommentsAPI = testCommentsAPI;