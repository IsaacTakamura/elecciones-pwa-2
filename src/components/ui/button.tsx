import React from 'react';

export const Button = (props: React.ButtonHTMLAttributes<HTMLButtonElement>) => {
  const { children, ...rest } = props;
  return (
    <button {...rest}>
      {children}
    </button>
  );
};