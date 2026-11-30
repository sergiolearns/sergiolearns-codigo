% Programa 2: separables con dsolve y la colonia de bacterias
% Del artículo «Ecuaciones diferenciales de primer orden — práctica con MATLAB: dsolve, familias de curvas, campos de direcciones con quiver y ode45 (y la solución que no pasaba por su punto)»
% https://sergiolearns.com/ecuaciones-diferenciales-practica/

syms y(x)
s1 = dsolve(y*diff(y, x) == x, y(0) == 3)   % separable con condición inicial
s2 = dsolve(diff(y, x) == 2*x*y)            % la curva de pendiente 2xy


k = log(4)/4                              % de 800 = 200*exp(4k)
P = @(t) 200*exp(k*t);                    % el modelo, como función
round(P(8))                               % bacterias a las 8 horas
tiempo = fzero(@(t) P(t) - 10000, 10)     % ¿cuándo llegan a 10 000?
duplica = log(2)/k                        % tiempo de duplicación (horas)
