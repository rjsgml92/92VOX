import network
import socket
import time

# ----------------------------------------------------
# 1. Tello 드론 Wi-Fi 설정
# ----------------------------------------------------
TELLO_SSID = 'TELLO-XXXXXX'  # 본인 Tello SSID 입력
TELLO_PASSWORD = ''          # Tello Wi-Fi는 기본적으로 비밀번호가 없음

TELLO_IP = '192.168.10.1'
TELLO_PORT = 8889
TELLO_ADDR = (TELLO_IP, TELLO_PORT)

# ----------------------------------------------------
# 2. ESP32 Wi-Fi 연결 (STA 모드)
# ----------------------------------------------------
wlan = network.WLAN(network.STA_IF)
wlan.active(True)

print(f"[{TELLO_SSID}] 드론 Wi-Fi 연결 시도 중...")
if not wlan.isconnected():
    wlan.connect(TELLO_SSID, TELLO_PASSWORD)
    timeout = 0
    while not wlan.isconnected():
        time.sleep(1)
        timeout += 1
        print(".", end="")
        if timeout > 10:
            print("\n❌ Wi-Fi 연결 실패! 드론 전원과 SSID를 확인하세요.")
            break

if wlan.isconnected():
    print("\n✅ ESP32가 Tello Wi-Fi에 성공적으로 연결되었습니다!")
    print("ESP32 IP 주소:", wlan.ifconfig()[0])
else:
    raise SystemExit("Wi-Fi 미연결로 프로그램을 종료합니다.")

# ----------------------------------------------------
# 3. UDP 소켓 생성 및 명령 전송 함수
# ----------------------------------------------------
sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
sock.bind(('', 9000))
sock.settimeout(3.0)  # 응답 대기 3초

def send_command(command):
    print(f"전송 명령: '{command}'")
    try:
        sock.sendto(command.encode('utf-8'), TELLO_ADDR)
        response, _ = sock.recvfrom(1024)
        res_str = response.decode('utf-8').strip()
        print(f"드론 응답: {res_str}")
        return res_str
    except OSError as e:
        print(f"⚠️ 드론 응답 없음 (Timeout: {e})")
        return None

# ----------------------------------------------------
# 4. 비행 시퀀스 실행
# ----------------------------------------------------
print("\n=== ESP32 -> Tello 2초 비행 테스트 시작 ===")

# SDK 모드 진입
res = send_command('command')

if res == 'ok':
    # 배터리 체크
    send_command('battery?')
    time.sleep(1)

    # 이륙
    print("\n🚀 이륙 명령 전송...")
    send_command('takeoff')

    # 2초간 공중 정지
    print("⏱️ 2초간 대기 중...")
    time.sleep(2)

    # 착륙
    print("🛬 착륙 명령 전송...")
    send_command('land')

else:
    print("❌ 드론 명령 모드('command') 진입 실패")

sock.close()
print("=== 비행 테스트 종료 ===")
