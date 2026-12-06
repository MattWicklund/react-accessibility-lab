
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import ModalExample from './examples/modal/ModalExample';

function App() {

  return (
    <Container
      component="main"
      maxWidth="lg"
      sx={{ py: 6 }}
    >
      <Typography component="h1" variant="h3" gutterBottom>
        React Accessibility Lab
      </Typography>

      <Typography color="text.secondary">
        Real-world accessibility problems and practical
        engineering solutions.
      </Typography>
      <ModalExample />
    </Container>
  );
}

export default App;
