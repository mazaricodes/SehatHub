import os
import shutil
from datetime import datetime
from typing import Dict, Any

SESSIONS: Dict[str, Dict[str, Any]] = {}
LOGS_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "session_logs")

def init_logs_dir():
    if os.path.exists(LOGS_DIR):
        shutil.rmtree(LOGS_DIR)
    os.makedirs(LOGS_DIR)

def log_entry(session_id: str, tab: str, result_dict: dict):
    if not session_id:
        return
        
    if session_id not in SESSIONS:
        SESSIONS[session_id] = {"entries": []}
        
    entry = {
        "tab": tab,
        "timestamp": datetime.utcnow().isoformat(),
        "result": result_dict
    }
    SESSIONS[session_id]["entries"].append(entry)
    
    if not os.path.exists(LOGS_DIR):
        os.makedirs(LOGS_DIR)
        
    log_file = os.path.join(LOGS_DIR, f"{session_id}.md")
    with open(log_file, "a", encoding="utf-8") as f:
        f.write(f"## Tab: {tab}\n")
        f.write(f"**Timestamp**: {entry['timestamp']}\n\n")
        f.write("```json\n")
        import json
        f.write(json.dumps(result_dict, indent=2, ensure_ascii=False))
        f.write("\n```\n\n---\n\n")

def get_summary(session_id: str) -> dict:
    if session_id not in SESSIONS:
        return {"entries": [], "total_calories": 0}
        
    entries = SESSIONS[session_id]["entries"]
    total_calories = 0
    
    for entry in entries:
        if entry["tab"] == "nutriscan":
            total_calories += entry["result"].get("estimated_calories", 0)
            
    return {
        "entries": entries,
        "total_calories": total_calories
    }

def end_session(session_id: str):
    if session_id in SESSIONS:
        del SESSIONS[session_id]
        
    log_file = os.path.join(LOGS_DIR, f"{session_id}.md")
    if os.path.exists(log_file):
        try:
            os.remove(log_file)
        except OSError:
            pass

def get_session_context_text(session_id: str) -> str:
    lines = []
    
    if session_id in SESSIONS and SESSIONS[session_id].get("entries"):
        entries = SESSIONS[session_id]["entries"]
        for e in entries:
            tab = e["tab"]
            ts = e["timestamp"]
            res = e["result"]
            
            summary = []
            if tab == "mediscan":
                presc = res.get("medicines", [])
                names = [p.get("medicine_name", "") for p in presc]
                summary.append(f"Medicines: {', '.join(names)}")
            elif tab == "triage":
                summary.append(f"Urgency: {res.get('urgency')}")
                summary.append(f"Action: {', '.join(res.get('action_steps', []))}")
            elif tab == "labsense":
                summary.append(f"Summary: {res.get('summary_explanation')}")
            elif tab == "nutriscan":
                summary.append(f"Food: {res.get('food_identified')} ({res.get('estimated_calories')} kcal)")
                summary.append(f"Safety: {res.get('glycemic_safety_score')}")
            elif tab == "skinsense":
                summary.append(f"Condition: {res.get('condition_identified')} (Severity: {res.get('severity')})")
            else:
                summary.append(f"Keys: {list(res.keys())}")
                
            lines.append(f"[{tab}] at {ts}: {', '.join(summary)}")
            
        return "\n".join(lines)
        
    # Fallback to reading the .md file if memory was cleared
    log_file = os.path.join(LOGS_DIR, f"{session_id}.md")
    if os.path.exists(log_file):
        try:
            with open(log_file, "r", encoding="utf-8") as f:
                content = f.read()
            # Basic summarization: extract lines that indicate Tab and basic JSON
            # But the requirement asks to summarize each entry compactly. Since we're parsing markdown, 
            # we'll just return a truncated version of the raw file to give the LLM some context, 
            # or try to parse the JSON blocks.
            import re
            import json
            
            blocks = re.split(r'## Tab: (.*?)\n\*\*Timestamp\*\*: (.*?)\n\n```json\n(.*?)\n```', content, flags=re.DOTALL)
            # blocks will have chunks of [pre, tab, ts, json_str, post, tab, ts, json_str, ...]
            # 0 is pre, 1 is tab, 2 is ts, 3 is json_str, 4 is post/pre...
            for i in range(1, len(blocks), 4):
                if i+2 < len(blocks):
                    tab = blocks[i]
                    ts = blocks[i+1]
                    try:
                        res = json.loads(blocks[i+2])
                        
                        summary = []
                        if tab == "mediscan":
                            presc = res.get("medicines", [])
                            names = [p.get("medicine_name", "") for p in presc]
                            summary.append(f"Medicines: {', '.join(names)}")
                        elif tab == "triage":
                            summary.append(f"Urgency: {res.get('urgency')}")
                            summary.append(f"Action: {', '.join(res.get('action_steps', []))}")
                        elif tab == "labsense":
                            summary.append(f"Summary: {res.get('summary_explanation')}")
                        elif tab == "nutriscan":
                            summary.append(f"Food: {res.get('food_identified')} ({res.get('estimated_calories')} kcal)")
                            summary.append(f"Safety: {res.get('glycemic_safety_score')}")
                        elif tab == "skinsense":
                            summary.append(f"Condition: {res.get('condition_identified')} (Severity: {res.get('severity')})")
                        else:
                            summary.append(f"Keys: {list(res.keys())}")
                            
                        lines.append(f"[{tab}] at {ts}: {', '.join(summary)}")
                    except json.JSONDecodeError:
                        lines.append(f"[{tab}] at {ts}: [Unparseable JSON]")
            return "\n".join(lines)
        except Exception as e:
            return f"Error reading fallback log: {str(e)}"
            
    return "No prior session history found."
