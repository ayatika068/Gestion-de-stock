import React, { useState } from "react";
import { Box, Typography, Button, TextField, InputAdornment } from "@mui/material";
import { Add as AddIcon, Search as SearchIcon } from "@mui/icons-material";

import ClientsList from "./ClientsList";
import ClientForm from "./ClientForm";
import Container from "../../../components/container/Container";

const ClientsPage = ({permissions}) => {
  const [formOpen, setFormOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  return (
    <Container>
    <Box sx={{ p: 4, backgroundColor: "#f5f7fa", minHeight: "100vh" }}>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4,flexWrap:"wrap" }}>
        <Typography variant="h4" component="h1" fontWeight="bold">
          Gestion des Clients
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center',justifyContent:"flex-end",width:"100%" }}>
          <TextField
            variant="outlined"
            placeholder="Rechercher un client..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            size="small"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon color="action" />
                </InputAdornment>
              ),
            }}
            sx={{ width: { xs: '100%', sm: 300 }, backgroundColor: "white", borderRadius: 1 }}
          />
          {permissions?.canCreateClients && (<Button
            id="btn-nouveau-client"
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            onClick={() => setFormOpen(true)}
            sx={{ borderRadius: 2, px: 3, height: 40 }}
          >
            Client
          </Button>)}
        </Box>
      </Box>

      <ClientsList searchTerm={searchTerm} permissions={permissions} />

      {formOpen && (
        <ClientForm
          open={formOpen}
          handleClose={() => setFormOpen(false)}
        />
      )}
    </Box>
    </Container>
  );
};

export default ClientsPage;
