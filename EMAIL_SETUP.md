# 이메일 전송 설정 가이드

Contact 폼에서 이메일을 자동으로 전송하려면 EmailJS 설정이 필요합니다.

## EmailJS 설정 방법

### 1. EmailJS 계정 생성
1. https://www.emailjs.com/ 에서 무료 계정 생성
2. 이메일 인증 완료

### 2. 이메일 서비스 연결
1. EmailJS 대시보드에서 "Email Services" 메뉴 선택
2. Gmail 또는 원하는 이메일 서비스 추가
3. Service ID 복사

### 3. 이메일 템플릿 생성
1. "Email Templates" 메뉴에서 새 템플릿 생성
2. 다음 변수 사용:
   - `{{from_name}}` - 보낸 사람 이름
   - `{{from_email}}` - 보낸 사람 이메일
   - `{{message}}` - 메시지 내용
3. 받는 사람: `bhm022527hm@gmail.com`
4. Template ID 복사

### 4. Public Key 확인
1. "Account" 메뉴에서 Public Key 확인

### 5. 코드 업데이트
`script.js` 파일에서 다음 부분을 수정하세요:

```javascript
// EmailJS 초기화
emailjs.init("YOUR_PUBLIC_KEY"); // 여기에 Public Key 입력

// 이메일 전송 부분
await emailjs.send(
    'YOUR_SERVICE_ID',    // 여기에 Service ID 입력
    'YOUR_TEMPLATE_ID',   // 여기에 Template ID 입력
    {
        from_name: formData.name,
        from_email: formData.email,
        message: formData.message,
        to_email: 'bhm022527hm@gmail.com'
    }
);
```

그리고 `script.js`의 371-395번째 줄 주석을 해제하세요.

## 대안: Formspree 사용

더 간단한 방법으로 Formspree를 사용할 수도 있습니다:
1. https://formspree.io/ 에서 계정 생성
2. 새 폼 생성
3. 받는 이메일: `bhm022527hm@gmail.com`
4. Form endpoint URL을 받아서 사용

