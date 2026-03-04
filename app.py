from flask import Flask, render_template, request, jsonify
from services.supabase_svc import supabase, get_all_modules_with_weights, update_module_weights

app = Flask(__name__)

# --- PAGE ROUTES ---
@app.route('/admin/ai-model-management')
def model_management_page():
    return render_template('admin/model_management.html')

# --- API ROUTES ---
@app.route('/api/modules', methods=['GET'])
def get_modules():
    try:
        data = get_all_modules_with_weights()
        return jsonify(data.data), 200
    except Exception as e:
        print(f"GET ERROR: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/api/modules', methods=['POST'])
def add_module():
    data = request.json
    try:
        # 1. Create Module
        mod_result = supabase.table("modules").insert({
            "module_code": data['module_code'],
            "module_name": data['module_name'],
            "credits": int(data['credits']) # Ensure integer
        }).execute()
        
        if not mod_result.data:
            raise Exception("DB Insert Failed")

        new_id = mod_result.data[0]['module_id']
        
        # 2. Create Default Weights (Initial Record)
        supabase.table("module_weightages").insert({
            "module_id": new_id,
            "logical_pct": 0,
            "theory_pct": 0,
            "practical_pct": 100
        }).execute()
        
        return jsonify({"message": "Module added"}), 201
    except Exception as e:
        print(f"POST ERROR: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/api/module-weights/<module_id>', methods=['PUT'])
def update_weights(module_id):
    data = request.json
    try:
        # Convert values to float for safety
        payload = {
            "logical_pct": float(data.get('logical_pct', 0)),
            "theory_pct": float(data.get('theory_pct', 0)),
            "practical_pct": float(data.get('practical_pct', 0))
        }
        
        # Call service function
        update_module_weights(module_id, payload)
        return jsonify({"message": "Weights updated successfully"}), 200
    except Exception as e:
        print(f"PUT ERROR: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/api/modules/<module_id>', methods=['DELETE'])
def delete_module(module_id):
    try:
        # Supabase will delete related weights if ON DELETE CASCADE is set
        supabase.table("modules").delete().eq("module_id", module_id).execute()
        return jsonify({"message": "Deleted"}), 200
    except Exception as e:
        print(f"DELETE ERROR: {e}")
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True)