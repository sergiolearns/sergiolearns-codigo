% Programa 2: el mapa de curvas de nivel con sus gradientes
% Del artículo «Derivadas parciales y gradiente — práctica con MATLAB: el mapa de la montaña, sus flechas y el plano que se apoya en ella (y el gradiente que salía con la fila al revés)»
% https://sergiolearns.com/derivadas-parciales-y-gradiente-practica/

[Xf, Yf] = meshgrid(-3:0.05:3, -2:0.05:2);   % rejilla fina para las curvas (cada 50 m)
Zf = 20 - Xf.^2 - 2*Yf.^2;                   % la altura en cada punto (.^ elemento a elemento)
contour(Xf, Yf, Zf, [8 11 14 17 19])         % el mapa: solo las alturas pedidas
hold on                                      % lo siguiente se dibuja encima, sin borrar
[X, Y] = meshgrid(-3:0.5:3, -2:0.5:2);       % rejilla gruesa para las flechas (cada 500 m)
Z = 20 - X.^2 - 2*Y.^2;
[U, V] = gradient(Z, 0.5);                   % gradiente numérico: diferencias entre vecinos / paso
quiver(X, Y, U, V)                           % una flecha (U, V) en cada punto (X, Y)
plot(1, 1, 'r.', 'MarkerSize', 20)           % el excursionista en P
axis equal                                   % la misma escala en los dos ejes: ángulos de verdad
title('Mapa de la montaña y su gradiente')
k = find(X == 1 & Y == 1);                   % en qué casilla de la rejilla está P
gradiente_en_P = [U(k) V(k)]                 % tiene que ser (-2, -4)
