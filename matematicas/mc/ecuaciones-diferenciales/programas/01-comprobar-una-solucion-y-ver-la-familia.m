% Programa 1: comprobar una solución y ver la familia
% Del artículo «Ecuaciones diferenciales de primer orden — práctica con MATLAB: dsolve, familias de curvas, campos de direcciones con quiver y ode45 (y la solución que no pasaba por su punto)»
% https://sergiolearns.com/ecuaciones-diferenciales-practica/

syms t
T = 20 + 70*exp(-t/10);                              % la solución que proponemos
comprobacion = simplify(diff(T, t) - (-0.1*(T - 20)))  % ¿cumple la ecuación?
for C = [-15 10 30 50 70]
    fplot(20 + C*exp(-t/10), [0 40])                 % una curva de la familia
    hold on
end
hold off
