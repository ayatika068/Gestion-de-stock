import React, { useEffect, useState } from 'react'
import { rdb } from '../../../services/FirebaseConfig';
import { onValue, push, ref, remove, set, update } from 'firebase/database';
import { Button, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import ModeEditIcon from '@mui/icons-material/ModeEdit';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import jsPDF from 'jspdf';

const Element =({element,permissions,index,deleteElement,handleModifyFactureDetails})=>{

    
    return(
        <TableRow key={element.uid}>
                        <TableCell>{index + 1}</TableCell>
                        <TableCell>{element.title}</TableCell>
                        <TableCell>{element.quantity}</TableCell>
                        <TableCell>{element.price}DH</TableCell>
                        <TableCell>{element.remise || 0} %</TableCell>
                        <TableCell>{element.price * element.quantity - (element.price * element.quantity * (element?.remise || 0)/100)}DH</TableCell>
                        <TableCell sx={{display:"flex",gap:0.5,justifyContent:"flex-start"}}>
                          {permissions?.canUpdateInvoices && (<Button onClick={() => handleModifyFactureDetails(element)}><ModeEditIcon/></Button>)}
                          {permissions?.canDeleteInvoices && (<Button color="error" onClick={() => deleteElement(element)}><DeleteIcon/></Button>)}
                        </TableCell>
            </TableRow>
    );
}

const FactureDetails = ({setOpenDetailsModal,factureDetailsEnvolope,permissions}) => {

    const [elements,setElements] = useState(null);
    const [factureId,setFactureId] = useState(null);
    const [factureTva,setFactureTva] = useState(0);
    const [openDeleteModal,setOpenDeleteModal] = useState(false)
    const [updateSign,setUpdateSign] = useState(false);

    const [title,setTitle] = useState("");
    const [quantity,setQuantity] = useState(1);
    const [price,setPrice] = useState(0);
    const [remise,setRemise] = useState(0);
    const [elementId,setElementId] = useState("");


    const addElement = (e) => {
        e.preventDefault();
  
        const id = Date.now();

        const addData = {
            id:id,
            title:title,
            quantity:quantity,
            price:price,
            remise:remise
        };
        const elementsRef = ref(rdb, `factures/${factureId}/elements/${id}`);
        set(elementsRef, addData);
        setTitle("");
    };


    const updateElement = (e) => {
        e.preventDefault();

        const UpdateData = {
            title:title,
            quantity:quantity,
            price:price,
            remise:remise
        };

        const elRef = ref(rdb, `factures/${factureId}/elements/${elementId}`);
        update(elRef, UpdateData);
        setUpdateSign(false);
        setTitle("");
        setElementId("");
        setQuantity(1);
        setPrice(0);
    };

    const handleModifyFactureDetails=(element)=>{
        setTitle(element.title);
        setQuantity(element.quantity);
        setPrice(element.price);
        setRemise(element?.remise || 0)
        setElementId(element.id);
        setUpdateSign(true);
    }

    const handleCancelUpdate =()=>{
        setUpdateSign(false);
        setTitle("");
        setElementId("");
        setQuantity(1);
        setRemise(0);
        setPrice(0);
    }

    const deleteElement = (element) => {
        const elRef = ref(rdb, `factures/${factureId}/elements/${element.id}`);
        remove(elRef);
    };

    const generatePDF = () => {
        const doc = new jsPDF();
        let yPosition = 20;
        
        // Title
        doc.setFontSize(20);
        doc.text('Facture', 105, yPosition, { align: 'center' });
        yPosition += 15;
        
        // Invoice details
        doc.setFontSize(11);
        doc.text(`Titre: ${factureDetailsEnvolope.title}`, 20, yPosition);
        yPosition += 8;
        doc.text(`Client: ${factureDetailsEnvolope.client}`, 20, yPosition);
        yPosition += 8;
        doc.text(`Date: ${new Date(factureDetailsEnvolope.date).toLocaleDateString('fr-FR')}`, 20, yPosition);
        yPosition += 8;
        doc.text(`Status: ${factureDetailsEnvolope.status}`, 20, yPosition);
        yPosition += 15;
        
        // Table headers
        doc.setFontSize(10);
        doc.setFont(undefined, 'bold');
        const headerY = yPosition;
        const col1 = 20, col2 = 35, col3 = 70, col4 = 100, col5 = 130, col6 = 160;
        
        doc.text('#', col1, headerY);
        doc.text('Titre', col2, headerY);
        doc.text('Quantité', col3, headerY);
        doc.text('Prix', col4, headerY);
        doc.text('Remise', col5, headerY);
        doc.text('Total', col6, headerY);
        
        // Draw header line
        yPosition += 2;
        doc.line(20, yPosition, 200, yPosition);
        yPosition += 8;
        
        // Table body
        doc.setFont(undefined, 'normal');
        elements?.forEach((element, index) => {
            const total = element.price * element.quantity - (element.price * element.quantity * (element?.remise || 0)/100);
            
            doc.text(String(index + 1), col1, yPosition);
            doc.text(element.title.substring(0, 15), col2, yPosition);
            doc.text(String(element.quantity), col3, yPosition);
            doc.text(`${element.price} DH`, col4, yPosition);
            doc.text(`${element.remise || 0}%`, col5, yPosition);
            doc.text(`${total.toFixed(2)} DH`, col6, yPosition);
            
            yPosition += 8;
        });
        
        // Totals line
        yPosition += 5;
        doc.line(20, yPosition, 200, yPosition);
        yPosition += 8;
        
        // Calculate totals
        const totalHT = elements?.reduce((total, element) => total + Number(element.price * element.quantity - (element.price * element.quantity*(element.remise || 0)/100) ), 0) || 0;
        const tvaAmount = totalHT * factureTva / 100;
        const totalTTC = totalHT + tvaAmount;
        
        // Add totals
        doc.setFont(undefined, 'bold');
        doc.text(`Total HT: ${totalHT.toFixed(2)} DH`, 20, yPosition);
        yPosition += 8;
        doc.text(`TVA (${factureTva}%): ${tvaAmount.toFixed(2)} DH`, 20, yPosition);
        yPosition += 8;
        doc.setFontSize(12);
        doc.text(`Total TTC: ${totalTTC.toFixed(2)} DH`, 20, yPosition);
        
        // Save the PDF
        doc.save(`facture_${factureDetailsEnvolope.title}.pdf`);
    };




    useEffect(()=>{
        console.log(elements)
    },[elements])
    
    useEffect(()=>{
        setFactureId(factureDetailsEnvolope.id);
        setFactureTva(factureDetailsEnvolope.tva || 0);
    },[factureDetailsEnvolope])

    useEffect(() => {

    const elementsRef = ref(rdb, `factures/${factureId}/elements`);

    const unsubscribe = onValue(elementsRef, (snapshot) => {
      const data = snapshot.val();

      if (data) {
        const list = Object.entries(data).map(([id, value]) => ({
          id,
          ...value
        }));
        setElements(list);
      } else {
        setElements([]);
      }
    });

    return () => unsubscribe();
  }, [factureId]);


  return (
    <div className='factureDetailsPage'>
        <div className="factureDetailsHeader">
            <h3>{factureDetailsEnvolope.title}</h3>
            <div style={{display: 'flex', gap: '10px'}}>
                <button onClick={()=> setOpenDetailsModal(false)}>x</button>
            </div>
        </div>

        <div className="factureDteailsBodyContainer">
            <div className="factureDeatailsLeftBody">
                <form onSubmit={updateSign ? updateElement: addElement}>
                    <h3>Ajouter un element</h3>
                    <br /><br />
                    <TextField
                        id="filled-helperText"
                        label="Title"
                        defaultValue={title} 
                        value={title}
                        variant="filled"
                        type='text' 
                        required
                        size='small'
                        className='emailInput'
                        fullWidth
                        onChange={(e)=> setTitle(e.target.value)}
                    />
                    <TextField
                        id="filled-helperText"
                        label="Quantite"
                        defaultValue={quantity} 
                        value={quantity}
                        variant="filled"
                        type='number' 
                        required
                        size='small'
                        className='emailInput'
                        fullWidth
                        onChange={(e)=> setQuantity(e.target.value)}
                    />
                    <TextField
                        id="filled-helperText"
                        label="Prix"
                        defaultValue={price} 
                        value={price}
                        variant="filled"
                        type='number' 
                        required
                        size='small'
                        className='emailInput'
                        fullWidth
                        onChange={(e)=> setPrice(e.target.value)}
                    />
                    <TextField
                        id="filled-helperText"
                        label="Remise (%)"
                        defaultValue={remise} 
                        value={remise}
                        variant="filled"
                        type='number' 
                        required
                        size='small'
                        className='emailInput'
                        fullWidth
                        onChange={(e)=> setRemise(e.target.value)}
                    />
                    {permissions?.canCreateInvoices &&  (
                        <Button
                        type="submit" 
                        variant="contained" 
                        color="primary" 
                        fullWidth
                    >
                        {updateSign ? "Mettre à jour" : "Sauvgarder"}
                      </Button>
                    )}
                      {updateSign && (
                        <Button
                        sx={{marginTop:"10px"}}
                        type="button" 
                        variant="contained" 
                        color="warning" 
                        fullWidth
                        onClick={()=> handleCancelUpdate()}
                    >
                        Anuller
                      </Button>
                      )}
                </form>
                <br />
                <Button variant="contained" color="primary" startIcon={<PictureAsPdfIcon />} onClick={generatePDF}>
                    Télécharger PDF
                </Button>
            </div>
            <div className="factureDeatailsRightBody">
            <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>#</TableCell>
              <TableCell>Titre</TableCell>
              <TableCell>Quantite</TableCell>
              <TableCell>Prix</TableCell>
              <TableCell>Remise</TableCell>
              <TableCell>Total</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {elements?.map((element,index) => (
              <Element key={index} index={index} permissions={permissions} element={element} handleModifyFactureDetails={()=> handleModifyFactureDetails(element)} deleteElement={()=> deleteElement(element)}/>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <div className="bottomTotal">
        <div>
            <h3>Total HT</h3>
            <p>{elements?.reduce((total, element) => total + Number(element.price * element.quantity - (element.price * element.quantity*(element.remise || 0)/100) ), 0)} DH</p>
        </div>
        <div>
            <h3>TVA ({factureTva + "%"})</h3>
            <p>{elements?.reduce((total, element) => total + Number(element.price * element.quantity - (element.price * element.quantity*(element.remise || 0)/100)), 0) * factureTva / 100} DH</p>
        </div>
        <div>
            <h3>Total TTC</h3>
            <p>{elements?.reduce((total, element) => total + Number(element.price * element.quantity - (element.price * element.quantity*(element.remise || 0)/100)), 0) + (elements?.reduce((total, element) => total + Number(element.price * element.quantity - (element.price * element.quantity*(element.remise || 0)/100)), 0) * factureTva / 100)} DH</p>
        </div>
      </div>
            </div>
        </div>
    </div>
  )
}

export default FactureDetails