import React from 'react';

// Exporta un componente 'Badge' que acepta 'children' y otras props
export const Badge = ({ children, ...rest }: { children: React.ReactNode; [key: string]: any }) => {
  
  // Devuelve un simple <span> para que actúe como un badge
  // Le pongo un borde rojo solo para que puedas verlo
  return (
    <span 
      {...rest} 
      style={{ 
        border: '1px solid red', 
        padding: '2px 5px', 
        borderRadius: '10px',
        display: 'inline-block'
      }}
    >
      {children}
    </span>
  );
};