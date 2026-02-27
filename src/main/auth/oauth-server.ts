import express from 'express';
import { shell } from 'electron';
import https from 'https';

let server: any = null;

export function startOAuthServer(port: number, clientId: string): Promise<string> {
    return new Promise((resolve, reject) => {
        const app = express();

        const scopes = 'repo,read:org,workflow,gist,notifications,read:user,user:email,delete_repo,admin:repo_hook,project';
        const authUrl = `https://github.com/login/oauth/authorize?client_id=${clientId}&scope=${scopes}&redirect_uri=http://localhost:${port}/callback`;

        // Open browser to GitHub OAuth
        shell.openExternal(authUrl);

        app.get('/callback', (req, res) => {
            const code = req.query.code as string;
            if (code) {
                res.send(`
          <html>
            <head>
              <style>
                body { 
                  font-family: 'Archivo Black', sans-serif; 
                  background: #FFFBF0; 
                  display: flex; 
                  align-items: center; 
                  justify-content: center; 
                  height: 100vh; 
                  margin: 0; 
                }
                .card {
                  border: 3px solid #000;
                  background: #fff;
                  padding: 40px;
                  box-shadow: 6px 6px 0px #000;
                  text-align: center;
                }
                h1 { color: #0A0A0A; margin: 0 0 10px; }
                p { color: #666; font-family: 'Syne', sans-serif; }
                .check { font-size: 48px; margin-bottom: 16px; }
              </style>
            </head>
            <body>
              <div class="card">
                <div class="check">✓</div>
                <h1>CONNECTED!</h1>
                <p>You can close this tab and return to myGit.</p>
              </div>
            </body>
          </html>
        `);

                // Close server after short delay
                setTimeout(() => {
                    if (server) {
                        server.close();
                        server = null;
                    }
                }, 1000);

                resolve(code);
            } else {
                res.status(400).send('No code received');
                reject(new Error('No code received from GitHub'));
            }
        });

        server = app.listen(port, () => {
            console.log(`OAuth callback server listening on port ${port}`);
        });

        // Timeout after 5 minutes
        setTimeout(() => {
            if (server) {
                server.close();
                server = null;
                reject(new Error('OAuth timeout — no callback received within 5 minutes'));
            }
        }, 5 * 60 * 1000);
    });
}

export async function exchangeCodeForToken(code: string, clientId: string, clientSecret: string): Promise<string> {
    if (!clientId || !clientSecret) {
        throw new Error('GITHUB_CLIENT_ID or GITHUB_CLIENT_SECRET not set');
    }

    return new Promise((resolve, reject) => {
        const postData = JSON.stringify({
            client_id: clientId,
            client_secret: clientSecret,
            code: code,
        });

        const options = {
            hostname: 'github.com',
            path: '/login/oauth/access_token',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'Content-Length': Buffer.byteLength(postData),
            },
        };

        const req = https.request(options, (res) => {
            let data = '';
            res.on('data', (chunk) => (data += chunk));
            res.on('end', () => {
                try {
                    const parsed = JSON.parse(data);
                    if (parsed.access_token) {
                        resolve(parsed.access_token);
                    } else {
                        reject(new Error(parsed.error_description || 'Failed to get access token'));
                    }
                } catch (e) {
                    reject(new Error('Failed to parse GitHub response'));
                }
            });
        });

        req.on('error', reject);
        req.write(postData);
        req.end();
    });
}
