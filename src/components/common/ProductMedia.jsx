import React from 'react';
import ProductIllustration from './ProductIllustration';

export default function ProductMedia({
  product,
  className = 'w-full h-36',
  altFallback = 'Detergent Product',
}) {
  if (product?.image) {
    return (
      <div
        className={`relative rounded-xl overflow-hidden bg-white dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 flex items-center justify-center p-1.5 ${className}`}
      >
        <img
          src={product.image}
          alt={product.name || product.productName || altFallback}
          className="w-full h-full object-contain rounded-lg"
          loading="lazy"
        />
      </div>
    );
  }

  return (
    <ProductIllustration
      type={product?.illustrationType || 'washing-powder'}
      className={className}
    />
  );
}
