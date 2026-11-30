% Pruébalo en el entorno de MATLAB
% Del artículo «Ecuaciones diferenciales de primer orden — teoría con un café que se enfría, una colonia de bacterias, campos de direcciones y los cuatro tipos (y el café que me bebí frío)»
% https://sergiolearns.com/ecuaciones-diferenciales/

% El café: resolver y dibujar
syms T(t)
sol = dsolve(diff(T, t) == -0.1*(T - 20), T(0) == 90)
fplot(sol, [0 40])        % la curva de enfriamiento
