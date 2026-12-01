% Pruébalo en el entorno de MATLAB
% Del artículo «Extremos y optimización — práctica con MATLAB: la caja más barata, el hessiano en un bucle y Lagrange en un dibujo (y las raíces complejas que me asustaron)»
% https://sergiolearns.com/extremos-y-optimizacion-practica/

Cn = @(v) 4*v(1)*v(2) + 32/v(2) + 32/v(1);
p = fminsearch(Cn, [1 3]);
fprintf('caja de %.2f x %.2f x %.2f dm\n', p(1), p(2), 16/(p(1)*p(2)))
syms x y
H = hessian(4*x*y + 32/y + 32/x, [x y]);
D = double(det(subs(H, [x y], [2 2])))
