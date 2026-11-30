% Programa 4: curvas polares y su derivada
% Del artículo «Integral doble y en polares — práctica con MATLAB: columnas que se vuelven integral, regiones dibujadas, los dos órdenes y una cardioide con tangentes (y el límite que puse en número)»
% https://sergiolearns.com/integral-doble-y-polares-practica/

syms t
fplot((1 + cos(t))*cos(t), (1 + cos(t))*sin(t), [0 2*pi])   % la cardioide
hold on
fplot(@(x) x + 1, [-0.6 0.7])                               % su tangente en t = pi/2
hold off
axis equal


syms t
r = 1 + cos(t);
x = r*cos(t); y = r*sin(t);
num = diff(y, t); den = diff(x, t);   % dy/dt y dx/dt
m = subs(num/den, t, pi/2)            % pendiente en t = pi/2
subs(num, t, pi/3)                    % numerador en pi/3: ¿tangente horizontal?
subs(den, t, 2*pi/3)                  % denominador en 2pi/3: ¿vertical?


syms t
fplot(2*cos(2*t)*cos(t), 2*cos(2*t)*sin(t), [0 2*pi])
axis equal
