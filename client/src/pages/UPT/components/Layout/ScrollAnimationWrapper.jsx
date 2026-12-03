import {motion} from "framer-motion";

export default function ScrollAnimationWrapper({children, className, viewport, ...props}) {
  return (
    <motion.div
      initial="offscreen"
      whileInView="onscreen"
      viewport={{ once: true, amount: 0.3, ...viewport }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  )
}
