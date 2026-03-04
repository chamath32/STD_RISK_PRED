import os
from supabase import create_client, Client
from dotenv import load_dotenv

# This tells Python exactly where the .env file is
basedir = os.path.abspath(os.path.dirname(__file__))
load_dotenv(os.path.join(basedir, '../.env'))

url = os.environ.get("SUPABASE_URL")
key = os.environ.get("SUPABASE_KEY")

# Troubleshooting Check
if not url or not key:
    print("❌ ERROR: Supabase URL or Key missing! Check your .env file.")
    print(f"Looked in: {os.path.join(basedir, '../.env')}")
else:
    print("✅ Supabase credentials loaded successfully.")

supabase: Client = create_client(url, key)

def get_all_modules_with_weights():
    # Adding .select("*, module_weightages(*)") is correct, 
    # but Supabase returns a list by default unless specified otherwise.
    return supabase.table("modules").select("*, module_weightages(*)").execute()

def update_module_weights(m_id, weights):
    return supabase.table("module_weightages").update(weights).eq("module_id", m_id).execute()