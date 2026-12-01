% Pruébalo en el entorno de MATLAB (práctica)
% Del artículo «Integral definida: áreas y volúmenes de revolución — práctica con MATLAB: sumas de Riemann que se afinan, el área entre curvas que se cruzan y el jarrón girado en 3D (y la integral que daba cero)»
% https://sergiolearns.com/integral-definida-areas-y-volumenes-practica/
syms x y
Vx = pi*int(sqrt(x)^2, x, 0, 4)     % discos alrededor del eje x
Vy = pi*int((y^2)^2, y, 0, 2)       % alrededor del eje y: radio x = y^2, tiras horizontales
Vhueco = pi*int(4^2 - (y^2)^2, y, 0, 2)  % la región entre la curva y x = 4, alrededor del eje y
