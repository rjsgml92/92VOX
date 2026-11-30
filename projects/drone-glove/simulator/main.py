# ESP32 MicroPython — 20초 연습 + 운영자 확인 + 10초 가상 체험
# 실제 드론으로 명령을 전송하지 않습니다.
import network, socket, time, gc
from machine import Pin, ADC

AP_NAME = 'DRONE-BOOTH'
AP_PASSWORD = 'CHANGE-ME-ESP32'
FLEX1_PIN = 35  # 상승
FLEX2_PIN = 34  # 하강

# 손가락을 편 상태에서 자동 보정합니다. 굽혔을 때 ADC값이 커지면 1, 작아지면 -1.
BEND_DIRECTION_1 = 1
BEND_DIRECTION_2 = 1
BEND_ON_DELTA = 120
BEND_OFF_DELTA = 75

flex1 = ADC(Pin(FLEX1_PIN))
flex2 = ADC(Pin(FLEX2_PIN))
flex1.atten(ADC.ATTN_11DB)
flex2.atten(ADC.ATTN_11DB)

def read_flex(adc):
    values = []
    for _ in range(5):
        values.append(adc.read())
        time.sleep_ms(2)
    values.sort()
    return values[2]

print('손가락 두 개를 모두 펴고 2초간 유지하세요. 기준값 보정 중...')
time.sleep(2)
a, b = [], []
for i in range(25):
    a.append(read_flex(flex1))
    b.append(read_flex(flex2))
    time.sleep_ms(15)
base1 = sum(a) // len(a)
base2 = sum(b) // len(b)
print('기준 ADC: FLEX1=',base1,' FLEX2=',base2)

ap = network.WLAN(network.AP_IF)
ap.active(True)
ap.config(essid=AP_NAME,password=AP_PASSWORD)
for _ in range(30):
    if ap.active():
        break
    time.sleep_ms(100)
print('Wi-Fi:',AP_NAME,' 비밀번호:',AP_PASSWORD)
print('브라우저: http://192.168.4.1')

server = socket.socket(socket.AF_INET,socket.SOCK_STREAM)
server.setsockopt(socket.SOL_SOCKET,socket.SO_REUSEADDR,1)
server.bind(('0.0.0.0',80))
server.listen(3)
state1 = False
state2 = False

def bent(value, baseline, direction, previous):
    change = (value-baseline)*direction
    if previous:
        return change >= BEND_OFF_DELTA
    return change >= BEND_ON_DELTA

def reply(client, status, content_type, body):
    client.send(('HTTP/1.0 '+status+'\r\nContent-Type: '+content_type+'\r\nCache-Control: no-store\r\nConnection: close\r\n\r\n').encode())
    client.send(body)

while True:
    client = None
    try:
        client, addr = server.accept()
        client.settimeout(2)
        request = client.recv(512)
        path = request.split(b' ')[1] if b' ' in request else b'/'
        if path.startswith(b'/state'):
            f1 = read_flex(flex1)
            f2 = read_flex(flex2)
            state1 = bent(f1,base1,BEND_DIRECTION_1,state1)
            state2 = bent(f2,base2,BEND_DIRECTION_2,state2)
            body = ('{"up":%s,"down":%s,"f1":%d,"f2":%d,"base1":%d,"base2":%d}' %
                ('true' if state1 else 'false','true' if state2 else 'false',f1,f2,base1,base2)).encode()
            reply(client,'200 OK','application/json; charset=utf-8',body)
        elif path in (b'/',b'/index.html'):
            client.send(b'HTTP/1.0 200 OK\r\nContent-Type: text/html; charset=utf-8\r\nCache-Control: no-store\r\nConnection: close\r\n\r\n')
            with open('index.html','rb') as f:
                while True:
                    chunk=f.read(1024)
                    if not chunk: break
                    client.write(chunk)
        else:
            reply(client,'404 Not Found','text/plain',b'Not found')
    except Exception as e:
        print('HTTP:',repr(e))
    finally:
        if client:
            try: client.close()
            except: pass
        gc.collect()
