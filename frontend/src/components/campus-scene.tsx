'use client';
import dynamic from 'next/dynamic';
export const Scene = dynamic(() => import('./three-scene'), {
  ssr: false,
  loading: () => (
    <div className="scene-loading">
      <div className="orb" />
      <span>Đang tải không gian 3D</span>
    </div>
  ),
});
