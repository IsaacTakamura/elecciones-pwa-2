import React from 'react';

// Props genéricas para todos los componentes 'falsos'
type PlaceholderProps = {
  children: React.ReactNode;
  [key: string]: any; // Acepta cualquier otra prop
};

// <Tabs> (El contenedor principal)
export const Tabs = ({ children, ...rest }: PlaceholderProps) => {
  return <div {...rest}>{children}</div>;
};

// <TabsList> (El contenedor de los botones)
export const TabsList = ({ children, ...rest }: PlaceholderProps) => {
  // Le pongo un borde gris para que se vea
  return <div {...rest} style={{ borderBottom: '2px solid #eee' }}>{children}</div>;
};

// <TabsTrigger> (El botón de cada pestaña)
export const TabsTrigger = ({ children, ...rest }: PlaceholderProps) => {
  return <button {...rest}>{children}</button>;
};

// <TabsContent> (El contenido de la pestaña)
export const TabsContent = ({ children, ...rest }: PlaceholderProps) => {
  return <div {...rest}>{children}</div>;
};