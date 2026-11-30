% Lo mismo en MATLAB: las cuentas de la teoría
% Del artículo «Ecuaciones diferenciales de primer orden — teoría con un café que se enfría, una colonia de bacterias, campos de direcciones y los cuatro tipos (y el café que me bebí frío)»
% https://sergiolearns.com/ecuaciones-diferenciales/

syms T(t)
cafe = dsolve(diff(T, t) == -0.1*(T - 20), T(0) == 90)
syms y(x)
general = dsolve(diff(y, x) == x*y)        % sin condición: aparece C1
particular = dsolve(diff(y, x) == x/y, y(0) == 3)


syms y(x)
lineal = dsolve(diff(y, x) == x - y, y(0) == 1)
[t, T] = ode45(@(t, T) -0.1*(T - 20), [0 30], 90);
T(end)                                      % temperatura a los 30 minutos
