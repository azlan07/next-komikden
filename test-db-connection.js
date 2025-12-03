/**
 * Test Database Connection Script
 * Untuk membangunkan Neon database dari cold start
 */

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL
    }
  }
});

async function testConnection() {
  console.log('🔄 Testing database connection...');
  console.log('📡 Database URL:', process.env.DATABASE_URL?.replace(/:[^:]*@/, ':****@'));
  
  try {
    console.log('⏳ Attempting to connect (may take 30-60s for cold start)...');
    
    // Test koneksi sederhana
    await prisma.$connect();
    console.log('✅ Database connection successful!');
    
    // Test query
    const result = await prisma.$queryRaw`SELECT 1 as result`;
    console.log('✅ Test query successful:', result);
    
    // Cek apakah table User sudah ada
    try {
      const userCount = await prisma.user.count();
      console.log(`✅ User table exists with ${userCount} records`);
    } catch (error) {
      console.log('⚠️  User table does not exist yet. Run: npx prisma db push');
    }
    
  } catch (error) {
    console.error('❌ Database connection failed:');
    console.error('Error Code:', error.code);
    console.error('Error Message:', error.message);
    
    if (error.code === 'P1001') {
      console.log('\n💡 Troubleshooting Tips:');
      console.log('1. Check Neon dashboard: https://console.neon.tech');
      console.log('2. Database might be suspended/sleeping (cold start)');
      console.log('3. Try opening Neon dashboard and wake the project');
      console.log('4. Wait 30-60 seconds and try again');
      console.log('5. Check if DATABASE_URL in .env is correct');
    }
    
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

testConnection()
  .catch((error) => {
    console.error('Unexpected error:', error);
    process.exit(1);
  });
