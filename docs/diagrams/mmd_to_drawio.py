import os
import sys
import html

def wrap_mermaid_to_drawio(mmd_content, filename):
    # Escape HTML special characters in the mermaid content
    safe_mmd = html.escape(mmd_content)
    
    # This style triggers the native Mermaid renderer in modern Draw.io
    style = "shadow=0;dashed=0;align=center;verticalAlign=middle;labelBackgroundColor=none;fillColor=none;strokeColor=none;shape=mxgraph.mermaid.mermaid;userStyle=1;"
    
    xml_template = f'''<mxfile host="Electron" modified="2024-03-12T00:00:00.000Z" agent="5.0" version="21.0.0" type="device">
  <diagram id="diagram_1" name="{filename}">
    <mxGraphModel dx="1000" dy="1000" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="850" pageHeight="1100" math="0" shadow="0">
      <root>
        <mxCell id="0" />
        <mxCell id="1" parent="0" />
        <mxCell id="2" value="{safe_mmd}" style="{style}" vertex="1" parent="1">
          <mxGeometry x="20" y="20" width="800" height="600" as="geometry" />
        </mxCell>
      </root>
    </mxGraphModel>
  </diagram>
</mxfile>'''
    return xml_template

def main():
    target_dir = "./"
    if len(sys.argv) > 1:
        target_dir = sys.argv[1]
    
    files = [f for f in os.listdir(target_dir) if f.endswith('.mmd')]
    
    if not files:
        print(f"❌ No .mmd files found in {target_dir}")
        return

    for f in files:
        print(f"📦 Converting {f} to correct .drawio format...")
        with open(os.path.join(target_dir, f), 'r', encoding='utf-8') as mmd_file:
            content = mmd_file.read()
            drawio_xml = wrap_mermaid_to_drawio(content, f)
            
            output_name = f.replace('.mmd', '.drawio')
            with open(os.path.join(target_dir, output_name), 'w', encoding='utf-8') as out_file:
                out_file.write(drawio_xml)
    
    print("✅ Finished! Now the .drawio files should render correctly in Draw.io.")

if __name__ == "__main__":
    main()
