const {
  isEmail,
  isURL,
  isPhone,
  isStrongPassword,
  isIPv4,
  isIPv6,
  isCreditCard,
  isHexColor,
  isJSON,
  isDate,
} = require('../../src/validators/input');

describe('Input Validators', () => {
  describe('isEmail', () => {
    test('valid emails', () => {
      expect(isEmail('test@example.com')).toBe(true);
      expect(isEmail('user.name@domain.co')).toBe(true);
      expect(isEmail('user+tag@mail.org')).toBe(true);
    });

    test('invalid emails', () => {
      expect(isEmail('')).toBe(false);
      expect(isEmail('not-an-email')).toBe(false);
      expect(isEmail('@domain.com')).toBe(false);
      expect(isEmail('user@')).toBe(false);
      expect(isEmail('user @domain.com')).toBe(false);
    });
  });

  describe('isURL', () => {
    test('valid URLs', () => {
      expect(isURL('https://example.com')).toBe(true);
      expect(isURL('http://localhost:3000')).toBe(true);
      expect(isURL('ftp://files.example.com/file.txt')).toBe(true);
    });

    test('invalid URLs', () => {
      expect(isURL('')).toBe(false);
      expect(isURL('not a url')).toBe(false);
      expect(isURL('example.com')).toBe(false);
    });
  });

  describe('isPhone', () => {
    test('valid phone numbers', () => {
      expect(isPhone('+1 555-123-4567')).toBe(true);
      expect(isPhone('555-123-4567')).toBe(true);
      expect(isPhone('+44 7946 0958')).toBe(true);
    });

    test('invalid phone numbers', () => {
      expect(isPhone('')).toBe(false);
      expect(isPhone('123')).toBe(false);
      expect(isPhone('not a phone')).toBe(false);
    });
  });

  describe('isStrongPassword', () => {
    test('strong passwords', () => {
      expect(isStrongPassword('Str0ng!Pass')).toBe(true);
      expect(isStrongPassword('C0mpl3x@Pass!')).toBe(true);
    });

    test('weak passwords', () => {
      expect(isStrongPassword('short')).toBe(false);
      expect(isStrongPassword('nouppercase1!')).toBe(false);
      expect(isStrongPassword('NOLOWERCASE1!')).toBe(false);
      expect(isStrongPassword('NoNumbers!!')).toBe(false);
      expect(isStrongPassword('NoSpecial123')).toBe(false);
    });
  });

  describe('isIPv4', () => {
    test('valid IPv4 addresses', () => {
      expect(isIPv4('192.168.1.1')).toBe(true);
      expect(isIPv4('0.0.0.0')).toBe(true);
      expect(isIPv4('255.255.255.255')).toBe(true);
    });

    test('invalid IPv4 addresses', () => {
      expect(isIPv4('')).toBe(false);
      expect(isIPv4('256.0.0.1')).toBe(false);
      expect(isIPv4('1.2.3')).toBe(false);
      expect(isIPv4('1.2.3.4.5')).toBe(false);
      expect(isIPv4('01.02.03.04')).toBe(false);
    });
  });

  describe('isIPv6', () => {
    test('valid IPv6 addresses', () => {
      expect(isIPv6('2001:0db8:85a3:0000:0000:8a2e:0370:7334')).toBe(true);
      expect(isIPv6('fe80:0000:0000:0000:0000:0000:0000:0001')).toBe(true);
    });

    test('invalid IPv6 addresses', () => {
      expect(isIPv6('')).toBe(false);
      expect(isIPv6('192.168.1.1')).toBe(false);
      expect(isIPv6('not-ipv6')).toBe(false);
    });
  });

  describe('isCreditCard', () => {
    test('valid credit card numbers (Luhn check)', () => {
      expect(isCreditCard('4111111111111111')).toBe(true);
      expect(isCreditCard('4111 1111 1111 1111')).toBe(true);
      expect(isCreditCard('5500-0000-0000-0004')).toBe(true);
    });

    test('invalid credit card numbers', () => {
      expect(isCreditCard('')).toBe(false);
      expect(isCreditCard('1234567890')).toBe(false);
      expect(isCreditCard('1234567890123456')).toBe(false);
      expect(isCreditCard('not a card')).toBe(false);
    });
  });

  describe('isHexColor', () => {
    test('valid hex colors', () => {
      expect(isHexColor('#fff')).toBe(true);
      expect(isHexColor('#FF0000')).toBe(true);
      expect(isHexColor('#abc')).toBe(true);
      expect(isHexColor('#123456')).toBe(true);
    });

    test('invalid hex colors', () => {
      expect(isHexColor('')).toBe(false);
      expect(isHexColor('fff')).toBe(false);
      expect(isHexColor('#ggg')).toBe(false);
      expect(isHexColor('#12345')).toBe(false);
      expect(isHexColor('#1234567')).toBe(false);
    });
  });

  describe('isJSON', () => {
    test('valid JSON strings', () => {
      expect(isJSON('{"key": "value"}')).toBe(true);
      expect(isJSON('[1, 2, 3]')).toBe(true);
      expect(isJSON('"hello"')).toBe(true);
      expect(isJSON('null')).toBe(true);
      expect(isJSON('42')).toBe(true);
    });

    test('invalid JSON strings', () => {
      expect(isJSON('')).toBe(false);
      expect(isJSON('{key: value}')).toBe(false);
      expect(isJSON('undefined')).toBe(false);
      expect(isJSON("{'key': 'value'}")).toBe(false);
    });
  });

  describe('isDate', () => {
    test('valid date strings', () => {
      expect(isDate('2024-01-15')).toBe(true);
      expect(isDate('January 1, 2024')).toBe(true);
      expect(isDate('2024-01-15T10:30:00Z')).toBe(true);
    });

    test('invalid date strings', () => {
      expect(isDate('not a date')).toBe(false);
      expect(isDate('')).toBe(false);
    });
  });
});
