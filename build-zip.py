import os
import zipfile

dist_dir = 'dist'
zip_filename = 'infinityfree-htdocs.zip'

# Remove existing zip if exists
if os.path.exists(zip_filename):
    os.remove(zip_filename)

with zipfile.ZipFile(zip_filename, 'w', zipfile.ZIP_DEFLATED) as zipf:
    for root, dirs, files in os.walk(dist_dir):
        for file in files:
            full_path = os.path.join(root, file)
            rel_path = os.path.relpath(full_path, dist_dir)
            # FORCE standard UNIX forward slash '/' so Linux creates real folders!
            arcname = rel_path.replace('\\', '/')
            zipf.write(full_path, arcname)
            print(f"Added: {arcname}")

print("\n--- Verification of entries in ZIP ---")
with zipfile.ZipFile(zip_filename, 'r') as zipf:
    for info in zipf.infolist():
        print(info.filename)

