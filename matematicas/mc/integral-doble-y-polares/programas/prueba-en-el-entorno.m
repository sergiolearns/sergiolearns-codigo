% Pruébalo en el entorno de MATLAB
% Del artículo «Integral doble y en polares — teoría con un montículo de tierra, rebanadas, cambio de orden y una pista circular (y los camiones que calculé a ojo)»
% https://sergiolearns.com/integral-doble-y-polares/

% El montículo del solar: volumen y dibujo
syms x y
f = 3 - x^2/8 - y^2/4;
V = int(int(f, y, 0, 2), x, 0, 4)   % 16 m^3
fsurf(f, [0 4 0 2])                 % el montículo en 3D (gíralo con el ratón)
