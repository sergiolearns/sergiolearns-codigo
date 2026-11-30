% Programa 2: ver el sólido y su suelo antes de integrar
% Del artículo «Integral doble y en polares — práctica con MATLAB: columnas que se vuelven integral, regiones dibujadas, los dos órdenes y una cardioide con tangentes (y el límite que puse en número)»
% https://sergiolearns.com/integral-doble-y-polares-practica/

syms x y
fsurf(3 - x^2/8 - y^2/4, [0 4 0 2])   % el montículo sobre el rectángulo
xlabel('x'); ylabel('y'); zlabel('z')
title('El montículo del solar')


plot([0 3 0 0], [0 0 6 0])     % contorno: (0,0) -> (3,0) -> (0,6) -> (0,0)
hold on
fplot(@(x) 6 - 2*x, [0 3])     % la frontera inclinada: y = 6 - 2x
hold off
axis equal
title('Suelo de la rampa')


syms x y
f = 6 - 2*x - y;                                % la rampa
V1 = int(int(f, y, 0, 6 - 2*x), x, 0, 3)        % tira vertical
V2 = int(int(f, x, 0, (6 - y)/2), y, 0, 6)      % tira horizontal
mal = int(int(f, y, 0, 6), x, 0, 3)             % límite en número: ¡mal!
