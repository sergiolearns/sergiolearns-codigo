% Programa 1: la distancia a partir de las lecturas del móvil
% Del artículo «Integrales y técnicas de integración — práctica con MATLAB: la distancia desde las lecturas del móvil, primitivas comprobadas y la familia F(x) + C (y el C que no era cero)»
% https://sergiolearns.com/integrales-y-tecnicas-de-integracion-practica/
% Programa 1: la distancia a partir de las lecturas de velocidad del móvil
t = 0:10:60;                       % instantes de las lecturas (s): 0, 10, ..., 60
v = [0 2.4 3.8 4.7 5.2 5.5 5.7];   % velocidad leída en cada instante (m/s)
d = trapz(t, v)                    % suma de los 6 trapecios: distancia en el minuto (m)
D = cumtrapz(t, v)                 % la misma suma acumulada: posición en cada lectura (m)
syms x                             % x es el tiempo en el modelo simbólico
vm = 6 - 6*exp(-x/20);             % el modelo que la aplicación ajusta a las lecturas
dm = int(vm, x, 0, 60)             % integral exacta entre 0 y 60 s
dmn = double(dm)                   % el mismo número en decimal
dif = dmn - d                      % cuánto se queda corta la suma de trapecios
fplot(vm, [0 60])                  % la curva del modelo...
hold on
plot(t, v, 'o')                    % ...y encima las siete lecturas
hold off
xlabel('t (s)')
ylabel('v (m/s)')
