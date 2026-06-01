
import React from 'react';

const SkeletonBlog: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-6 py-12 animate-pulse">
      <div className="h-12 bg-gray-200 rounded-lg w-3/4 mb-4"></div>
      <div className="h-6 bg-gray-200 rounded-lg w-1/2 mb-10"></div>
      
      <div className="aspect-video w-full bg-gray-200 rounded-2xl mb-12"></div>
      
      <div className="space-y-8">
        {[1, 2, 3].map((i) => (
          <div key={i}>
            <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-5/6 mb-2"></div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SkeletonBlog;
