import sys
import os
import json
import zipfile
import xml.etree.ElementTree as ET
import re

def extract_text_from_docx(file_path):
    if not os.path.exists(file_path):
        return None
    try:
        doc = zipfile.ZipFile(file_path)
        xml_content = doc.read('word/document.xml')
        doc.close()
        tree = ET.XML(xml_content)
        namespace = {'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
        
        paragraphs = []
        for paragraph in tree.iterfind('.//w:p', namespace):
            texts = [node.text for node in paragraph.iterfind('.//w:t', namespace) if node.text]
            if texts:
                paragraphs.append(''.join(texts).strip())
        return paragraphs
    except Exception as e:
        print(f"Error docx: {str(e)}")
        return None

def extract_text_from_txt(file_path):
    if not os.path.exists(file_path):
        return None
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            return [line.strip() for line in f.readlines() if line.strip()]
    except Exception as e:
        print(f"Error txt: {str(e)}")
        return None

def parse_routine_to_json(lines):
    """
    Intenta adivinar la estructura asumiendo:
    'Día X: Nombre' o 'Día X'
    '1. Nombre Ejercicio'
    'Series: ...'
    'Notas: ...'
    """
    days = []
    current_day = None
    current_exercise = None

    day_pattern = re.compile(r'^D[íi]a\s+(\d+)(?:\s*[-:]\s*(.*))?', re.IGNORECASE)
    exercise_pattern = re.compile(r'^(\d+[A-Z]?)\.\s+(.*)', re.IGNORECASE)

    for line in lines:
        if not line: continue
        
        # Detectar Día
        day_match = day_pattern.match(line)
        if day_match:
            if current_exercise and current_day:
                current_day["exercises"].append(current_exercise)
                current_exercise = None
            if current_day:
                days.append(current_day)
            
            day_num = int(day_match.group(1))
            title = day_match.group(2) if day_match.group(2) else f"Rutina {day_num}"
            current_day = {
                "day": day_num,
                "title": title,
                "exercises": []
            }
            continue

        # Detectar Ejercicio
        ex_match = exercise_pattern.match(line)
        if ex_match and current_day is not None:
            if current_exercise:
                current_day["exercises"].append(current_exercise)
            
            ex_id = f"d{current_day['day']}-e{len(current_day['exercises'])+1}"
            current_exercise = {
                "id": ex_id,
                "name": f"{ex_match.group(1)}. {ex_match.group(2)}",
                "sets": "",
                "notes": ""
            }
            continue

        # Si estamos dentro de un ejercicio, buscar series y notas
        if current_exercise:
            l_lower = line.lower()
            if l_lower.startswith("series:") or l_lower.startswith("sets:") or l_lower.startswith("efec:"):
                current_exercise["sets"] = line
            else:
                if current_exercise["notes"]:
                    current_exercise["notes"] += " " + line
                else:
                    current_exercise["notes"] = line

    if current_exercise and current_day:
        current_day["exercises"].append(current_exercise)
    if current_day:
        days.append(current_day)
        
    return days

def generate_data_js(days_data, output_path="data.js"):
    js_content = "const workoutData = " + json.dumps(days_data, indent=2, ensure_ascii=False) + ";\n"
    with open(output_path, "w", encoding="utf-8") as f:
        f.write(js_content)
    print(f"✅ ¡Archivo {output_path} generado con éxito!")

if __name__ == '__main__':
    if len(sys.argv) > 1:
        file_path = sys.argv[1]
        lines = None
        if file_path.lower().endswith('.docx'):
            lines = extract_text_from_docx(file_path)
        elif file_path.lower().endswith('.txt'):
            lines = extract_text_from_txt(file_path)
        else:
            print("Formato no soportado. Usa .docx o .txt")
            sys.exit(1)
            
        if lines:
            parsed_data = parse_routine_to_json(lines)
            if parsed_data:
                generate_data_js(parsed_data, "data.js")
            else:
                print("No se encontró estructura reconocible de rutina en el archivo.")
    else:
        print("Uso: python read_docx.py rutina.docx (o rutina.txt)")
        print("El documento debe tener la estructura:")
        print("Día 1 - Pecho")
        print("1. Press Banca")
        print("Series: 3x10")
        print("Notas: Bajar lento")
