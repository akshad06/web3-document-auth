import { motion } from "framer-motion";
import {
  AlertCircle,
  CheckCircle2,
  FileUp,
  Loader2,
  ShieldCheck,
  X,
} from "lucide-react";

export const pageVariants = {
  initial: { opacity: 0, y: 18 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1], staggerChildren: 0.08 },
  },
  exit: { opacity: 0, y: -12, transition: { duration: 0.2 } },
};

export const itemVariants = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.42, ease: "easeOut" } },
};

export const Page = ({ children, className = "" }) => (
  <motion.section
    className={`page ${className}`}
    variants={pageVariants}
    initial="initial"
    animate="animate"
    exit="exit"
  >
    {children}
  </motion.section>
);

export const Panel = ({ children, className = "", delay = 0 }) => (
  <motion.div
    className={`glass-panel ${className}`}
    variants={itemVariants}
    transition={{ delay }}
    whileHover={{ y: -4, transition: { duration: 0.2 } }}
  >
    {children}
  </motion.div>
);

export const Button = ({
  children,
  className = "",
  variant = "primary",
  loading = false,
  icon: Icon,
  ...props
}) => (
  <motion.button
    className={`btn btn-${variant} ${className}`}
    whileHover={{ y: props.disabled ? 0 : -2, scale: props.disabled ? 1 : 1.01 }}
    whileTap={{ scale: props.disabled ? 1 : 0.98 }}
    disabled={props.disabled || loading}
    {...props}
  >
    {loading ? <Loader2 size={18} className="spin" /> : Icon ? <Icon size={18} /> : null}
    <span>{children}</span>
  </motion.button>
);

export const Toast = ({ message, type = "info" }) => {
  if (!message) return null;
  const isSuccess = type === "success";
  const Icon = isSuccess ? CheckCircle2 : AlertCircle;
  return (
    <motion.div
      className={`toast toast-${type}`}
      initial={{ opacity: 0, y: -8, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -8 }}
    >
      <Icon size={18} />
      <span>{message}</span>
    </motion.div>
  );
};

export const Modal = ({ open, title, text, onClose }) => {
  if (!open) return null;
  return (
    <motion.div
      className="modal-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="modal-panel"
        initial={{ opacity: 0, y: 18, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 18, scale: 0.96 }}
        transition={{ duration: 0.24 }}
      >
        <button className="modal-close" onClick={onClose} aria-label="Close modal">
          <X size={18} />
        </button>
        <span className="auth-icon"><CheckCircle2 size={28} /></span>
        <h3>{title}</h3>
        <p>{text}</p>
        <Button type="button" onClick={onClose}>Continue</Button>
      </motion.div>
    </motion.div>
  );
};

export const Badge = ({ children, tone = "blue" }) => (
  <span className={`status-badge badge-${tone}`}>{children}</span>
);

export const SkeletonRows = ({ rows = 4 }) => (
  <div className="skeleton-list" aria-label="Loading">
    {Array.from({ length: rows }).map((_, index) => (
      <div className="skeleton-row" key={index}>
        <span />
        <span />
        <span />
      </div>
    ))}
  </div>
);

export const EmptyState = ({ title, text, icon: Icon = ShieldCheck }) => (
  <motion.div className="empty-state" variants={itemVariants}>
    <div className="empty-icon">
      <Icon size={28} />
    </div>
    <h3>{title}</h3>
    <p>{text}</p>
  </motion.div>
);

export const FileDropzone = ({
  file,
  onFile,
  label = "Drop your document here",
  accept = "application/pdf, image/*, .doc,.docx",
  helperText = "PDF, images, DOC and DOCX supported",
}) => {
  const handleDrop = (event) => {
    event.preventDefault();
    const selected = event.dataTransfer.files?.[0];
    if (selected) onFile(selected);
  };

  return (
    <motion.label
      className={`dropzone ${file ? "dropzone-active" : ""}`}
      onDragOver={(event) => event.preventDefault()}
      onDrop={handleDrop}
      whileHover={{ scale: 1.01 }}
      whileTap={{ scale: 0.995 }}
    >
      <input
        type="file"
        accept={accept}
        onChange={(event) => onFile(event.target.files?.[0] || null)}
      />
      <span className="dropzone-icon">
        <FileUp size={24} />
      </span>
      <strong>{file ? file.name : label}</strong>
      <small>{file ? `${Math.max(file.size / 1024, 1).toFixed(1)} KB selected` : helperText}</small>
    </motion.label>
  );
};
