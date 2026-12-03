import React, { useMemo, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import getScrollAnimation from "../utils/getScrollAnimation";
import ScrollAnimationWrapper from "./Layout/ScrollAnimationWrapper";

/* ─────────────────────────── default data ─────────────────────────── */
const DEFAULT_TREE = {
  id: "root",
  name: "Kepala UPT",
  sub: "Dr. Budi Santoso, M.Kom",
  children: [
    {
      id: "ka-lab",
      name: "Kepala Lab Komputer",
      sub: "Andi Wijaya, S.Kom",
      children: [
        { id: "tek1", name: "Teknisi Lab A", sub: "Rudi Hartono", children: [] },
        { id: "tek2", name: "Teknisi Lab B", sub: "Sari Dewi", children: [] },
      ],
    },
    {
      id: "ka-bahasa",
      name: "Kepala Lab Bahasa",
      sub: "Siti Rahayu, M.Pd",
      children: [
        { id: "ins1", name: "Instruktur Bahasa", sub: "Ahmad Fauzi", children: [] },
      ],
    },
    {
      id: "admin",
      name: "Administrasi",
      sub: "Rina Kusuma",
      children: [],
    },
  ],
};

/* ─────────────────────────── helpers ─────────────────────────── */
let _nextId = 100;
const uid = () => `node-${_nextId++}`;

function cloneTree(node) {
  return { ...node, children: node.children.map(cloneTree) };
}

function updateNode(tree, id, patch) {
  if (tree.id === id) return { ...tree, ...patch };
  return { ...tree, children: tree.children.map((c) => updateNode(c, id, patch)) };
}

function addChild(tree, parentId) {
  if (tree.id === parentId) {
    const child = { id: uid(), name: "Jabatan Baru", sub: "Nama", children: [] };
    return { ...tree, children: [...tree.children, child] };
  }
  return { ...tree, children: tree.children.map((c) => addChild(c, parentId)) };
}

function removeNode(tree, id) {
  return {
    ...tree,
    children: tree.children
      .filter((c) => c.id !== id)
      .map((c) => removeNode(c, id)),
  };
}

/* ─────────────────────────── EditModal ─────────────────────────── */
function EditModal({ node, onSave, onClose }) {
  const [name, setName] = useState(node.name);
  const [sub, setSub] = useState(node.sub);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.85, opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-sm mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        <h4 className="text-lg font-bold text-black-600 mb-5">Edit Jabatan</h4>
        <label className="block text-sm font-medium text-black-500 mb-1">Jabatan</label>
        <input
          className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-4 text-sm outline-none focus:border-orange-500 transition"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <label className="block text-sm font-medium text-black-500 mb-1">Nama / Keterangan</label>
        <input
          className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-6 text-sm outline-none focus:border-orange-500 transition"
          value={sub}
          onChange={(e) => setSub(e.target.value)}
        />
        <div className="flex gap-3 justify-end">
          <button
            className="px-4 py-2 rounded-lg border border-gray-300 text-sm text-black-500 hover:bg-gray-50 transition"
            onClick={onClose}
          >
            Batal
          </button>
          <button
            className="px-4 py-2 rounded-lg bg-orange-500 text-white text-sm font-semibold hover:bg-orange-600 transition"
            onClick={() => onSave({ name, sub })}
          >
            Simpan
          </button>
        </div>
      </motion.div>
    </div>
  );
}

/* ─────────────────────────── OrgNode ─────────────────────────── */
function OrgNode({ node, onEdit, onAdd, onDelete, isRoot = false, depth = 0 }) {
  const [expanded, setExpanded] = useState(true);
  const hasChildren = node.children && node.children.length > 0;

  const cardColors = [
    "border-orange-400 bg-orange-50",
    "border-blue-400 bg-blue-50",
    "border-emerald-400 bg-emerald-50",
    "border-purple-400 bg-purple-50",
    "border-pink-400 bg-pink-50",
  ];
  const color = cardColors[depth % cardColors.length];

  return (
    <div className="flex flex-col items-center">
      {/* ── card ── */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: depth * 0.06 }}
        className={`relative group border-2 ${color} rounded-xl px-5 py-3 shadow-md min-w-[140px] max-w-[180px] text-center cursor-pointer select-none`}
      >
        <p className="font-semibold text-sm text-black-600 leading-tight">{node.name}</p>
        <p className="text-xs text-gray-500 mt-0.5">{node.sub}</p>

        {/* action buttons */}
        <div className="absolute -top-3 right-1 hidden group-hover:flex gap-1 z-10">
          <button
            title="Edit"
            onClick={() => onEdit(node)}
            className="bg-white border border-gray-200 rounded-full w-6 h-6 flex items-center justify-center text-xs text-blue-500 hover:bg-blue-50 shadow transition"
          >✏️</button>
          <button
            title="Tambah anak"
            onClick={() => onAdd(node.id)}
            className="bg-white border border-gray-200 rounded-full w-6 h-6 flex items-center justify-center text-xs text-green-500 hover:bg-green-50 shadow transition"
          >＋</button>
          {!isRoot && (
            <button
              title="Hapus"
              onClick={() => onDelete(node.id)}
              className="bg-white border border-gray-200 rounded-full w-6 h-6 flex items-center justify-center text-xs text-red-500 hover:bg-red-50 shadow transition"
            >✕</button>
          )}
        </div>

        {/* expand/collapse toggle */}
        {hasChildren && (
          <button
            onClick={() => setExpanded((v) => !v)}
            className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-white border border-gray-200 rounded-full w-5 h-5 flex items-center justify-center text-[10px] text-gray-500 hover:bg-gray-100 shadow z-10 transition"
          >
            {expanded ? "▲" : "▼"}
          </button>
        )}
      </motion.div>

      {/* ── children ── */}
      <AnimatePresence>
        {hasChildren && expanded && (
          <motion.div
            key="children"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            {/* vertical connector */}
            <div className="flex justify-center">
              <div className="w-0.5 h-6 bg-gray-300" />
            </div>

            {/* horizontal bar + children */}
            <div className="relative flex items-start justify-center gap-0">
              {node.children.length > 1 && (
                <div
                  className="absolute top-0 left-0 right-0 h-0.5 bg-gray-300"
                  style={{ margin: "0 50px" }}
                />
              )}
              {node.children.map((child, idx) => (
                <div key={child.id} className="flex flex-col items-center px-3">
                  {/* vertical stub down to child */}
                  <div className="w-0.5 h-6 bg-gray-300" />
                  <OrgNode
                    node={child}
                    depth={depth + 1}
                    onEdit={onEdit}
                    onAdd={onAdd}
                    onDelete={onDelete}
                  />
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ─────────────────────────── main component ─────────────────────────── */
const StrukturOrganisasi = () => {
  const scrollAnimation = useMemo(() => getScrollAnimation(), []);
  const [tree, setTree] = useState(() => cloneTree(DEFAULT_TREE));
  const [editing, setEditing] = useState(null); // node being edited

  const handleEdit = useCallback((node) => setEditing(node), []);
  const handleSave = useCallback(
    (patch) => {
      setTree((t) => updateNode(t, editing.id, patch));
      setEditing(null);
    },
    [editing]
  );
  const handleAdd = useCallback((parentId) => setTree((t) => addChild(t, parentId)), []);
  const handleDelete = useCallback((id) => setTree((t) => removeNode(t, id)), []);

  return (
    <section className="w-full py-20" id="struktur">
      <div className="max-w-screen-xl px-6 sm:px-8 lg:px-16 mx-auto">
        {/* heading */}
        <ScrollAnimationWrapper className="flex flex-col items-center text-center mb-14">
          <motion.span
            variants={scrollAnimation}
            className="text-orange-500 text-sm font-semibold tracking-widest uppercase mb-2"
          >
            Organisasi
          </motion.span>
          <motion.h2
            variants={scrollAnimation}
            className="text-3xl sm:text-4xl font-bold text-black-600 leading-snug"
          >
            Struktur Organisasi UPT
          </motion.h2>
          <motion.p
            variants={scrollAnimation}
            className="mt-3 text-black-500 max-w-xl"
          >
            Hover pada jabatan untuk mengedit, menambah, atau menghapus node. Klik ▼/▲ untuk lipat/buka cabang.
          </motion.p>
        </ScrollAnimationWrapper>

        {/* tree canvas – horizontally scrollable on small screens */}
        <div className="w-full overflow-x-auto pb-6">
          <div className="flex justify-center min-w-[600px] py-4">
            <OrgNode
              node={tree}
              isRoot
              onEdit={handleEdit}
              onAdd={handleAdd}
              onDelete={handleDelete}
            />
          </div>
        </div>
      </div>

      {/* edit modal */}
      <AnimatePresence>
        {editing && (
          <EditModal
            key="modal"
            node={editing}
            onSave={handleSave}
            onClose={() => setEditing(null)}
          />
        )}
      </AnimatePresence>
    </section>
  );
};

export default StrukturOrganisasi;
