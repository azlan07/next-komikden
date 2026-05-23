import dns from 'dns';

/**
 * Configure global DNS resolution to AdGuard DNS servers
 */
export function configureAdGuardDNS() {
  try {
    const servers = ['94.140.14.14', '94.140.15.15'];
    dns.setServers(servers);
    console.log('✅ Global DNS servers set to AdGuard DNS:', servers);
  } catch (error) {
    console.error('❌ Failed to set DNS servers:', error);
  }
}
