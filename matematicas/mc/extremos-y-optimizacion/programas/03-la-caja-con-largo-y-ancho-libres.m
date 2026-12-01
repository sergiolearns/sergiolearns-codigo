% Programa 3: la caja con largo y ancho libres
% Del artículo «Extremos y optimización — práctica con MATLAB: la caja más barata, el hessiano en un bucle y Lagrange en un dibujo (y las raíces complejas que me asustaron)»
% https://sergiolearns.com/extremos-y-optimizacion-practica/

Cn = @(v) 4*v(1)*v(2) + 32/v(2) + 32/v(1);   % el coste, con v = [x y]
[p, cmin] = fminsearch(Cn, [1 1]);           % busca el mínimo empezando en x = 1, y = 1
fprintf('largo = %.4f dm, ancho = %.4f dm, coste = %.4f céntimos\n', p(1), p(2), cmin)
syms x y
C = 4*x*y + 32/y + 32/x;
grad_en_2_2 = subs(gradient(C, [x y]), [x y], [2 2])'    % tiene que ser (0, 0)
D = det(subs(hessian(C, [x y]), [x y], [2 2]))           % tiene que ser positivo
fcontour(C, [1 4 1 4], 'LevelList', [48 50 55 60 70])
hold on
plot(2, 2, 'r*')
axis equal
xlabel('largo x (dm)')
ylabel('ancho y (dm)')
title('Curvas de nivel del coste de la caja')
