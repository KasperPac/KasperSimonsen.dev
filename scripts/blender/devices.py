"""Builds the phone and tablet shown in the agency hero and exports them to art/export/devices.glb.

Run headless, so it never touches an open Blender window or art/office.blend:

    blender --background --factory-startup --python scripts/blender/devices.py

This script is the source of the models: there is no .blend for them. Both devices stand upright, face the
viewer (-Y in Blender, +Z in the exported file) and are centred on the origin. The tablet is 1 unit wide and
the phone 1 unit tall, so the site scales each from one number. Each device is one empty (device_phone,
device_tablet) holding its parts; the part named *_screen carries 0-1 UVs for the screenshot.

They are generic devices, not copies of a product: no logos, no maker's details.
"""
import math
from pathlib import Path

import bmesh
import bpy

REPO = Path(__file__).resolve().parents[2]
OUT = REPO / "art" / "export" / "devices.glb"


def rounded_rect(width, height, radius, segments=10):
    """Points of a rounded rectangle centred on the origin, as (x, z)."""
    points = []
    corners = [(width / 2 - radius, height / 2 - radius, 0), (-width / 2 + radius, height / 2 - radius, 90),
               (-width / 2 + radius, -height / 2 + radius, 180), (width / 2 - radius, -height / 2 + radius, 270)]
    for cx, cz, start in corners:
        for step in range(segments + 1):
            angle = math.radians(start + 90 * step / segments)
            points.append((cx + radius * math.cos(angle), cz + radius * math.sin(angle)))
    return points


def material(name, colour, metallic, roughness):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    shader = mat.node_tree.nodes["Principled BSDF"]
    shader.inputs["Base Color"].default_value = (*colour, 1)
    shader.inputs["Metallic"].default_value = metallic
    shader.inputs["Roughness"].default_value = roughness
    return mat


def add(name, mesh_builder, mat, parent, bevel=0.0):
    bm = bmesh.new()
    mesh_builder(bm)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    for polygon in mesh.polygons:
        polygon.use_smooth = True
    mesh.set_sharp_from_angle(angle=math.radians(40))
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    obj.data.materials.append(mat)
    obj.parent = parent
    if bevel:
        modifier = obj.modifiers.new("bevel", "BEVEL")
        modifier.width = bevel
        modifier.segments = 4
        modifier.limit_method = "ANGLE"
        modifier.angle_limit = math.radians(60)
    return obj


def slab(width, height, radius, front, depth, at=(0.0, 0.0)):
    """A rounded rectangle from y=front back to y=front+depth. depth 0 makes a flat face."""
    def build(bm):
        verts = [bm.verts.new((x + at[0], front, z + at[1])) for x, z in rounded_rect(width, height, radius)]
        face = bm.faces.new(verts)
        if depth:
            extruded = bmesh.ops.extrude_face_region(bm, geom=[face])
            bmesh.ops.translate(bm, verts=[g for g in extruded["geom"] if isinstance(g, bmesh.types.BMVert)], vec=(0, depth, 0))
    return build


def facing_viewer(obj):
    """A flat part must face -Y. recalc_face_normals cannot tell which way a lone face should point."""
    if obj.data.polygons[0].normal.y > 0:
        obj.data.flip_normals()


def screen(name, width, height, radius, front, mat, parent):
    obj = add(name, slab(width, height, radius, front, 0), mat, parent)
    facing_viewer(obj)
    uv = obj.data.uv_layers.new(name="UVMap")
    for loop in obj.data.loops:
        x, _, z = obj.data.vertices[loop.vertex_index].co
        uv.data[loop.index].uv = (x / width + 0.5, z / height + 0.5)
    return obj


def lens(name, radius, at, back, mat, parent):
    def build(bm):
        made = bmesh.ops.create_cone(bm, cap_ends=True, segments=24, radius1=radius, radius2=radius, depth=0.006)
        bmesh.ops.rotate(bm, verts=made["verts"], cent=(0, 0, 0), matrix=__import__("mathutils").Matrix.Rotation(math.radians(90), 3, "X"))
        bmesh.ops.translate(bm, verts=made["verts"], vec=(at[0], back, at[1]))
    return add(name, build, mat, parent)


def phone(mats):
    root = bpy.data.objects.new("device_phone", None)
    bpy.context.scene.collection.objects.link(root)
    height, bezel, depth = 1.0, 0.02, 0.046
    screen_h = height - 2 * bezel
    screen_w = screen_h * 9 / 18.65
    width = screen_w + 2 * bezel
    front = -depth / 2
    add("device_phone_body", slab(width, height, 0.078, front, depth), mats["body"], root, bevel=0.012)
    facing_viewer(add("device_phone_glass", slab(width - 0.012, height - 0.012, 0.072, front - 0.0006, 0), mats["glass"], root))
    screen("device_phone_screen", screen_w, screen_h, 0.06, front - 0.0012, mats["screen"], root)
    facing_viewer(add("device_phone_island", slab(0.13, 0.034, 0.017, front - 0.0018, 0, at=(0, height / 2 - bezel - 0.04)), mats["glass"], root))
    # Side buttons: power on the right, volume on the left.
    add("device_phone_power", slab(0.008, 0.11, 0.004, -0.007, 0.014, at=(width / 2 + 0.001, 0.16)), mats["body"], root)
    add("device_phone_volume", slab(0.008, 0.16, 0.004, -0.007, 0.014, at=(-width / 2 - 0.001, 0.2)), mats["body"], root)
    # The camera bump and its lenses, on the back.
    add("device_phone_bump", slab(0.2, 0.2, 0.05, depth / 2 - 0.002, 0.012, at=(width / 2 - 0.135, height / 2 - 0.135)), mats["body"], root, bevel=0.004)
    for index, (dx, dz) in enumerate([(-0.045, 0.045), (-0.045, -0.045), (0.045, 0.0)]):
        lens(f"device_phone_lens_{index}", 0.036, (width / 2 - 0.135 + dx, height / 2 - 0.135 + dz), depth / 2 + 0.012, mats["glass"], root)
    return root


def tablet(mats):
    root = bpy.data.objects.new("device_tablet", None)
    bpy.context.scene.collection.objects.link(root)
    width, bezel, depth = 1.0, 0.026, 0.02
    screen_w = width - 2 * bezel
    screen_h = screen_w * 9 / 16
    height = screen_h + 2 * bezel
    front = -depth / 2
    add("device_tablet_body", slab(width, height, 0.042, front, depth), mats["body"], root, bevel=0.005)
    facing_viewer(add("device_tablet_glass", slab(width - 0.008, height - 0.008, 0.039, front - 0.0005, 0), mats["glass"], root))
    screen("device_tablet_screen", screen_w, screen_h, 0.02, front - 0.001, mats["screen"], root)
    add("device_tablet_power", slab(0.07, 0.006, 0.003, -0.004, 0.008, at=(width / 2 - 0.1, height / 2 + 0.001)), mats["body"], root)
    lens("device_tablet_lens", 0.02, (-width / 2 + 0.07, height / 2 - 0.07), depth / 2 + 0.002, mats["glass"], root)
    return root


def main():
    for obj in list(bpy.data.objects):
        bpy.data.objects.remove(obj, do_unlink=True)
    mats = {
        "body": material("device_body", (0.115, 0.15, 0.17), 0.85, 0.34),
        "glass": material("device_glass", (0.006, 0.008, 0.01), 0.0, 0.1),
        "screen": material("device_screen", (0.9, 0.9, 0.9), 0.0, 0.5),
    }
    phone(mats)
    tablet(mats)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=str(OUT),
        export_format="GLB",
        export_apply=True,  # applies the bevels
        export_yup=True,
        export_cameras=False,
        export_animations=False,
        export_materials="EXPORT",
    )
    print(f"devices: {round(OUT.stat().st_size / 1024)} KB, {len(bpy.data.objects)} objects")


if __name__ == "__main__":
    main()
