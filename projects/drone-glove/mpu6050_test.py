from machine import Pin, I2C
import time

# I2C1 (GP27: SCL, GP26: SDA)
i2c = I2C(1, scl=Pin(27), sda=Pin(26), freq=400000)
MPU6050_ADDR = 0x68

# MPU6050 Sleep 해제
i2c.writeto_mem(MPU6050_ADDR, 0x6B, bytes([0]))

def read_raw_data(addr):
    high = i2c.readfrom_mem(MPU6050_ADDR, addr, 1)[0]
    low = i2c.readfrom_mem(MPU6050_ADDR, addr + 1, 1)[0]
    val = (high << 8) | low
    if val > 32768:
        val -= 65536
    return val

print("=== 수직 설치 맞춤 동작 감지 테스트 ===")
print("센서가 세워진 기준 동작을 판별합니다.\n")

while True:
    acc_x = read_raw_data(0x3B) / 16384.0
    acc_y = read_raw_data(0x3D) / 16384.0
    acc_z = read_raw_data(0x3F) / 16384.0
    
    gyro_x = read_raw_data(0x43) / 131.0
    gyro_y = read_raw_data(0x45) / 131.0
    gyro_z = read_raw_data(0x47) / 131.0

    status = []

    # 1. 세워진 상태 기준 손목 위 / 아래 꺾기 (Z축 변화 기준)
    if acc_z > 0.4:
        status.append("⬆️ 손목 오른쪽")
    elif acc_z < -0.4:
        status.append("⬇️ 손목 왼쪽")

    # 2. 좌 / 우 기울임 (Y축 변화 기준)
    if acc_y > 0.4:
        status.append("➡️ 손목 위")
    elif acc_y < -0.4:
        status.append("⬅️ 손목 아래")

    # 3. 손목 뒤집기/회전 (X축 자이로 기준)
    if gyro_x > 60 or gyro_x < -60:
        status.append("🔄 손목 회전 중")

    if not status:
        state_str = "평평함 (기본 상태)"
    else:
        state_str = " | ".join(status)

    print(f"상태: {state_str:<28} (Acc_X:{acc_x:5.2f}, Acc_Y:{acc_y:5.2f}, Acc_Z:{acc_z:5.2f})")

    time.sleep(0.15)