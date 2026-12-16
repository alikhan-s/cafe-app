import React from 'react';

// role=status + screen-reader-only text, so loading is announced, not just drawn.
// The spinner stops for users who ask the OS for reduced motion.
const Loader = ({ label = 'Loading…' }) => {
    return (
        <div className="flex justify-center items-center py-10" role="status" aria-live="polite">
            <div className="animate-spin motion-reduce:animate-none rounded-full h-16 w-16 border-t-4 border-b-4 border-yellow-600" aria-hidden="true"></div>
            <span className="sr-only">{label}</span>
        </div>
    );
};

export default Loader;
