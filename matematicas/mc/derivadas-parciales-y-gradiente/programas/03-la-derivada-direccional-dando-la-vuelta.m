% Programa 3: la derivada direccional dando la vuelta completa
% Del artículo «Derivadas parciales y gradiente — práctica con MATLAB: el mapa de la montaña, sus flechas y el plano que se apoya en ella (y el gradiente que salía con la fila al revés)»
% https://sergiolearns.com/derivadas-parciales-y-gradiente-practica/

syms x y
h = 20 - x^2 - 2*y^2;
gP = double(subs(gradient(h, [x y]), [x y], [1 1]))'   % el gradiente en P, como fila de números
th = 0:15:345;                      % 24 direcciones, cada 15 grados
U = [cosd(th); sind(th)];           % cada columna es un vector unitario (cos, sen)
Du = gP * U;                        % las 24 derivadas direccionales de una vez
[maximo, i] = max(Du)               % la mayor y su posición en la lista
angulo_del_maximo = th(i)
norma = norm(gP)                    % el máximo exacto, según la teoría
angulo_del_gradiente = mod(atan2d(gP(2), gP(1)), 360)   % su dirección, entre 0 y 360
plot(th, Du, 'o-')
axis([0 360 -5 5])
xlabel('ángulo (grados)')
ylabel('derivada direccional')
title('Cuánto sube el terreno en P según la dirección')
grid on
