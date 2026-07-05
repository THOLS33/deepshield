import React from "react";

/** Wraps a page in a max-width container with consistent padding. */
export default function PageContainer({ children, className = "", testId }) {
    return (
        <div
            data-testid={testId}
            className={`w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-6 lg:py-10 ${className}`}
        >
            {children}
        </div>
    );
}
