document.addEventListener('DOMContentLoaded', () => {
    fetchModules();
});

async function fetchModules() {
    try {
        const response = await fetch('/api/modules');
        const modules = await response.json();
        
        console.log("Modules received:", modules);

        const tableBody = document.getElementById('module-table-body');
        tableBody.innerHTML = '';

        modules.forEach(mod => {
            // FIX: Your console shows module_weightages is an OBJECT, not an array
            const weights = mod.module_weightages || {};

            // Access properties directly from the object
            const log = parseFloat(weights.logical_pct || 0);
            const theo = parseFloat(weights.theory_pct || 0);
            const prac = parseFloat(weights.practical_pct || 0);
            
            const total = log + theo + prac;

            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${mod.module_code}</td>
                <td>${mod.module_name}</td>
                <td><input type="number" class="w-input" value="${log}" id="log-${mod.module_id}"></td>
                <td><input type="number" class="w-input" value="${theo}" id="theo-${mod.module_id}"></td>
                <td><input type="number" class="w-input" value="${prac}" id="prac-${mod.module_id}"></td>
                <td id="total-${mod.module_id}" class="total-cell" style="color: ${total === 100 ? '#2EAF7D' : 'red'}">
                    ${total}%
                </td>
                <td>
                    <button class="btn-update" onclick="updateWeight('${mod.module_id}')">Update</button>
                    <button class="btn-update" style="background: #ff4d4d; margin-left: 5px;" onclick="deleteModule('${mod.module_id}')">Delete</button>
                </td>
            `;
            tableBody.appendChild(row);
        });
    } catch (err) {
        console.error("Error loading modules:", err);
    }
}

async function addNewModule() {
    const code = document.getElementById('new-mod-code').value;
    const name = document.getElementById('new-mod-name').value;
    const credits = document.getElementById('new-mod-credits').value;

    if(!code || !name) return showToast("Please fill all fields", "error");

    const response = await fetch('/api/modules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ module_code: code, module_name: name, credits: credits })
    });

    if(response.ok) {
        showToast("Module added!", "success");
        fetchModules(); 
    } else {
        showToast("Error adding module", "error");
    }
}

async function deleteModule(id) {
    if(!confirm("Are you sure you want to delete this module?")) return;

    const response = await fetch(`/api/modules/${id}`, { method: 'DELETE' });
    if(response.ok) {
        showToast("Module deleted", "success");
        fetchModules();
    } else {
        showToast("Delete failed", "error");
    }
}

async function updateWeight(id) {
    const log = parseFloat(document.getElementById(`log-${id}`).value) || 0;
    const theo = parseFloat(document.getElementById(`theo-${id}`).value) || 0;
    const prac = parseFloat(document.getElementById(`prac-${id}`).value) || 0;
    
    const total = log + theo + prac;
    const totalCell = document.getElementById(`total-${id}`);
    totalCell.innerText = total + "%";

    if (total !== 100) {
        totalCell.style.color = "red";
        showToast("Error: Total must be 100%", "error");
        return;
    }
    
    const response = await fetch(`/api/module-weights/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            logical_pct: log,
            theory_pct: theo,
            practical_pct: prac
        })
    });

    if (response.ok) {
        showToast("Weights updated successfully!", "success");
        fetchModules(); // Refresh to confirm data from DB
    } else {
        showToast("Update failed", "error");
    }
}

function showToast(msg, type) {
    const container = document.getElementById('toast-container');
    container.innerHTML = `<div class="toast ${type}">${msg}</div>`;
    setTimeout(() => container.innerHTML = '', 4000);
}