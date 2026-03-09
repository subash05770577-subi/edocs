import requests
import os

API = 'http://127.0.0.1:5000'

# 1. Register
reg_data = {
    'full_name': 'Automated Test',
    'email': 'auto.test@example.com',
    'phone': '9990001111',
    'password': 'Auto@123',
    'address': 'Test address'
}
print('Registering user...')
r = requests.post(f'{API}/api/register', json=reg_data)
print('Register status:', r.status_code, r.text)

# 2. Login
login = {'username': reg_data['email'], 'password': reg_data['password']}
print('\nLogging in...')
r = requests.post(f'{API}/api/applicant-login', json=login)
print('Login status:', r.status_code, r.text)
if not r.ok:
    raise SystemExit('Login failed')
user = r.json().get('user')
user_id = user.get('id')
print('User id:', user_id)

# 3. Submit application (no files)
print('\nSubmitting application...')
resp = requests.post(f'{API}/api/apply', data={'applicant_id': user_id, 'certificate_type': 'residence'})
print('Apply:', resp.status_code, resp.text)

# 4. List my applications
print('\nListing my applications...')
resp = requests.get(f'{API}/api/my-applications/{user_id}')
print('My apps:', resp.status_code, resp.text)
apps = resp.json()
if not apps:
    raise SystemExit('No applications found')
app_id = apps[0]['id']
print('Picked application id:', app_id)

# 5. Create dummy certificate file
cert_dir = os.path.join('uploads','certificates')
os.makedirs(cert_dir, exist_ok=True)
cert_path = os.path.join(cert_dir, f'cert_for_app_{app_id}.pdf')
with open(cert_path, 'wb') as f:
    f.write(b'PDF-DUMMY-CONTENT')
print('\nCreated dummy certificate at', cert_path)

# 6. Approve application (upload certificate)
print('\nApproving application (uploading certificate)...')
with open(cert_path, 'rb') as cf:
    files = {'certificate': (os.path.basename(cert_path), cf, 'application/pdf')}
    data = {'application_id': str(app_id)}
    resp = requests.post(f'{API}/api/approve-application', files=files, data=data)
print('Approve response:', resp.status_code, resp.text)

# 7. Download certificate
print('\nDownloading certificate...')
resp = requests.get(f'{API}/api/download-certificate/{app_id}')
print('Download status:', resp.status_code)
if resp.status_code == 200:
    out_path = f'downloaded_certificate_{app_id}.pdf'
    with open(out_path, 'wb') as out:
        out.write(resp.content)
    print('Saved to', out_path, 'size', os.path.getsize(out_path))
else:
    print('Download body:', resp.text)

print('\nE2E test completed')
