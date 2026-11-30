# AegisRoad demo video — 60 to 90 seconds

## Screen setup

Record two honest segments: first the Wokwi ESP32 circuit and Serial Monitor, then the local browser dashboard. They are separate simulations and are not live-connected. Keep that clear in narration. Do not describe demo scores as measured accuracy.

## Narration and clicks

**0–8 sec — Problem**  
“A single sensor can confuse a hard stop or a lost connection with an accident. AegisRoad combines vehicle signals with movement context and keeps a human in the decision loop.”

**8–35 sec — ESP32 + sensor**  
In Wokwi start the circuit with the Serial Monitor open. Show normal values, click the MPU6050 and set `accelX` to `4.0`.  
“This virtual ESP32 reads a simulated MPU6050 and emits GPS-tagged telemetry. When the test acceleration crosses our demonstration threshold, it raises a potential incident and switches on the alert indicator. This is a controlled sensor simulation.”

**35–65 sec — Dashboard fusion**  
Switch to `index.html`, select **Crash-like event**, run it. Pause on the evidence breakdown.  
“The dashboard demo shows how an upstream gateway can combine an IMU spike, sudden speed loss and stable location into a reviewable incident. This screen uses its own built-in simulated samples; it is not receiving the Wokwi stream.”

**65–75 sec — Human review**  
Click **Verify incident**.  
“An operator reviews the evidence. Verification is shown here; external emergency escalation is outside this prototype.”

**75–90 sec — Signal dropout**  
Choose **Signal interruption**, run it.  
“When GPS disappears without impact evidence, the gateway marks a connectivity interruption and buffers data. Missing location alone is not treated as a crash.”

**90–95 sec — Close**  
“AegisRoad is a decision-support prototype for evidence-based road incident awareness.”

## Suggested file name

`AegisRoad_demo_simulation.mp4`
