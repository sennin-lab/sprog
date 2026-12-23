import { normPath } from './utils';

/** Fictional file system used by the LFI / command-injection / upload exercises. */
export const VFS: Record<string, string> = {
  '/var/www/html/index.php': '<?php echo "welcome"; ?>',
  '/var/www/html/about.html': '<h1>会社概要</h1>',
  '/var/www/html/app.js': 'console.log("hi");',
  '/var/www/flag.txt': 'FLAG{path_traversal_lfi}',
  '/var/www/secret.txt': 'FLAG{cmd_injection_rce}',
  '/etc/passwd': 'root:x:0:0:root:/root:/bin/bash\nwww-data:x:33:33:www-data:/var/www:/usr/sbin/nologin\nsato:x:1002:1002::/home/sato:/bin/bash',
  '/etc/hosts': '127.0.0.1 localhost\n10.0.0.1 lab-gateway',
  '/home/sato/.bash_history': 'ls\ncd /var/www\ncat secret.txt',
  '/var/log/nginx/access.log': '10.0.0.12 GET / 200\n198.51.100.4 GET /login 200',
};

function runOne(cmd: string): string {
  const [c = '', ...rest] = cmd.split(/\s+/);
  const arg = rest.join(' ');
  switch (c) {
    case 'ping':
      return 'PING ' + (arg || '127.0.0.1') + ' 56(84) bytes of data.\n64 bytes from ' + (arg || '127.0.0.1') +
        ': icmp_seq=1 ttl=64 time=0.041 ms\n\n--- 1 packets transmitted, 1 received, 0% packet loss ---';
    case 'id': return 'uid=33(www-data) gid=33(www-data) groups=33(www-data)';
    case 'whoami': return 'www-data';
    case 'uname': return 'Linux lab-web 6.1.0-lab #1 SMP x86_64 GNU/Linux';
    case 'pwd': return '/var/www/html';
    case 'echo': return arg.replace(/^["']|["']$/g, '');
    case 'ls': {
      const p = normPath(arg.startsWith('/') ? arg : '/var/www/html/' + arg);
      const dir = p.endsWith('/') ? p : p + '/';
      const kids = [...new Set(Object.keys(VFS).filter(k => k.startsWith(dir) && k !== dir).map(k => k.slice(dir.length).split('/')[0]))];
      return kids.join('  ');
    }
    case 'cat': {
      const p = normPath(arg.startsWith('/') ? arg : '/var/www/html/' + arg);
      return VFS[p] !== undefined ? VFS[p] : 'cat: ' + arg + ': No such file or directory';
    }
    case '': return '';
    default: return c + ': command not found';
  }
}

/** Runs `a; b && c | d` style input against the fake shell. */
export function fakeShell(input: string): string {
  const segs = input.split(/;|&&|\|\||\|/).map(s => s.trim()).filter(Boolean);
  return segs.map(runOne).join('\n');
}
