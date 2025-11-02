# Contributing to SolRemit

Thank you for your interest in contributing to SolRemit! This document provides guidelines and instructions for contributing.

## Getting Started

1. **Fork the repository**
2. **Clone your fork**: `git clone https://github.com/YOUR_USERNAME/solremit-dapp.git`
3. **Create a branch**: `git checkout -b feature/your-feature-name`
4. **Make your changes**
5. **Test thoroughly**
6. **Submit a pull request**

## Development Setup

See [README.md](README.md) and [DEPLOYMENT.md](DEPLOYMENT.md) for setup instructions.

## Code Style

### Rust (Smart Contracts)
- Follow [Rust Style Guide](https://doc.rust-lang.org/1.0.0/style/style/index.html)
- Use `cargo fmt` before committing
- Run `cargo clippy` to catch common issues
- Keep functions small and focused
- Add comprehensive comments for complex logic

### TypeScript (Frontend)
- Use TypeScript strict mode
- Follow React best practices
- Use functional components with hooks
- Run `npm run lint` before committing
- Format with Prettier

## Commit Messages

Follow conventional commits format:

```
type(scope): description

Detailed explanation if needed
```

Types:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes
- `refactor`: Code refactoring
- `test`: Adding tests
- `chore`: Maintenance tasks

## Pull Request Process

1. **Update documentation** if needed
2. **Add tests** for new features
3. **Ensure all tests pass**
4. **Update CHANGELOG.md**
5. **Get code review approval**
6. **Squash commits** before merging

## Testing

### Smart Contracts
```bash
anchor test
```

### Frontend
```bash
cd app
npm test
```

## Security

- **Never commit** private keys or secrets
- **Report vulnerabilities** via GitHub Security tab
- **Follow** security best practices
- **Audit** smart contracts thoroughly

## Questions?

Open an issue or reach out on Discord.

Thank you for contributing! 🚀

