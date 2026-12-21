/* =====================================================
   NFS – Costeo DB (P. PARTES simplificado)
   ===================================================== */

'use strict';

/* Canonical categories – mirror column A dropdown of "PLANTILLA DE P. (2)",
   sourced from the named ranges in 'P. PARTES'!A610:A620 of the base file. */
const NFS_COST_CATEGORIES = [
  { code: 'MOTOREDUCTOR',    label: 'Motoreductor' },
  { code: 'PROPELAS',        label: 'Propelas' },
  { code: 'ACOPLE_BRIDADO',  label: 'Acople bridado' },
  { code: 'ACOPLE_DIRECTO',  label: 'Acople directo' },
  { code: 'EJE_TUBULAR',     label: 'Eje tubular' },
  { code: 'EJE_MACIZO',      label: 'Eje macizo' },
  { code: 'PLETINAS',        label: 'Pletinas' },
  { code: 'PERNOS',          label: 'Pernos' },
  { code: 'PLACA',           label: 'Placa (valor fijo $50.000)' },
  { code: 'NO_APLICA',       label: 'No aplica (valor $0)' },
  { code: 'OTROS',           label: 'Otros (entrada manual)' },
];

const NFS_COSTEO_DB = (function () {
  const KEY = 'nfs_costeo_parts_v1';
  const HANDLE_KEY = 'costparts';

  // Base completa extraída de 'P. PARTES' + hojas de despiece (P, EJXA, EJXC, AB, AD) del archivo
  // PP-03 PLANTILLA DE PRECIOS (554 partes; 424 con lista de materiales/servicios asociada).
  const DEFAULT_PARTS = [
    { id: 1, categoria: 'PROPELAS', codigo: 'P2-ABM', descripcion: 'Propela Turbina 160 mm eje 1" con Manzana Acero 304SS', precio: 381250.0, bom: [ { descripcion: 'Material Propelas T160', cantidad: 1.0, precioManual: 110000.0 }, { descripcion: 'Barra de 1 1/2" * 0,15 m 304SS', cantidad: 0.15, precioManual: 87000.0 }, { descripcion: 'Maquinado de manzana de 1 1/2"', cantidad: 1.0, precioManual: 178200.0 }, { descripcion: 'Mecanizado Propelas T160', cantidad: 1.0, precioManual: 50000.0 }, { descripcion: 'SandBlasting T160', cantidad: 1.0, precioManual: 30000.0 } ] },
    { id: 2, categoria: 'PROPELAS', codigo: 'P2-BBM', descripcion: 'Propela Turbina  200 mm eje 1" con Manzana Acero 304SS', precio: 391250.0, bom: [ { descripcion: 'Material Propelas T200', cantidad: 1.0, precioManual: 120000.0 }, { descripcion: 'Barra de 1 1/2" * 0,15 m 304SS', cantidad: 0.15, precioManual: 87000.0 }, { descripcion: 'Maquinado de manzana de 1 1/2"', cantidad: 1.0, precioManual: 178200.0 }, { descripcion: 'Mecanizado Propelas T200', cantidad: 1.0, precioManual: 50000.0 }, { descripcion: 'SandBlasting T200', cantidad: 1.0, precioManual: 30000.0 } ] },
    { id: 3, categoria: 'PROPELAS', codigo: 'P2-BBMS', descripcion: 'Propela Turbina  200 mm eje 1" con Manzana Acero 316SS', precio: 435200.0, bom: [ { descripcion: 'Material Propelas T200 316SS', cantidad: 1.0, precioManual: 156000.0 }, { descripcion: 'Barra de 1 1/2" * 0,15 m 316SS', cantidad: 0.15, precioManual: 140000.0 }, { descripcion: 'Maquinado de manzana de 1 1/2"', cantidad: 1.0, precioManual: 178200.0 }, { descripcion: 'Mecanizado Propelas T200', cantidad: 1.0, precioManual: 50000.0 }, { descripcion: 'SandBlasting T200', cantidad: 1.0, precioManual: 30000.0 } ] },
    { id: 4, categoria: 'PROPELAS', codigo: 'P2-BCM', descripcion: 'Propela Turbina  200 mm eje 1 1/4 " con Manzana Acero 304SS', precio: 423100.0, bom: [ { descripcion: 'Material Propelas T200', cantidad: 1.0, precioManual: 120000.0 }, { descripcion: 'Barra de 2" * 0,15 m 304SS', cantidad: 0.15, precioManual: 154000.0 }, { descripcion: 'Maquinado de manzana de 2"', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'Mecanizado Propelas T200', cantidad: 1.0, precioManual: 50000.0 }, { descripcion: 'SandBlasting T200', cantidad: 1.0, precioManual: 30000.0 } ] },
    { id: 5, categoria: 'PROPELAS', codigo: 'P2-BCMS', descripcion: 'Propela Turbina  200 mm eje 1 1/4 " con Manzana Acero 316SS', precio: 472000.0, bom: [ { descripcion: 'Material Propelas T200 316SS', cantidad: 1.0, precioManual: 156000.0 }, { descripcion: 'Barra de 2" * 0,15 m 316SS', cantidad: 0.15, precioManual: 240000.0 }, { descripcion: 'Maquinado de manzana de 2"', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'Mecanizado Propelas T200', cantidad: 1.0, precioManual: 50000.0 }, { descripcion: 'SandBlasting T200', cantidad: 1.0, precioManual: 30000.0 } ] },
    { id: 6, categoria: 'PROPELAS', codigo: 'P2-BEC', descripcion: 'Propela Turbina 200 mm eje 2" con Casquete 304SS', precio: 450000.0, bom: [ { descripcion: 'Material Propelas T200 304SS', cantidad: 1.0, precioManual: 120000.0 }, { descripcion: 'CASQUETE 2" TURBINA 304SS', cantidad: 1.0, precioManual: 250000.0 }, { descripcion: 'Mecanizado Propelas T200', cantidad: 1.0, precioManual: 50000.0 }, { descripcion: 'SandBlasting T200', cantidad: 1.0, precioManual: 30000.0 } ] },
    { id: 7, categoria: 'PROPELAS', codigo: 'P2-BECS', descripcion: 'Propela Turbina 200 mm eje 2" con Casquete 316SS', precio: 561000.0, bom: [ { descripcion: 'Material Propelas T200 316SS', cantidad: 1.0, precioManual: 156000.0 }, { descripcion: 'CASQUETE 2" TURBINA 316SS', cantidad: 1.0, precioManual: 325000.0 }, { descripcion: 'Mecanizado Propelas T200', cantidad: 1.0, precioManual: 50000.0 }, { descripcion: 'SandBlasting T200', cantidad: 1.0, precioManual: 30000.0 } ] },
    { id: 8, categoria: 'PROPELAS', codigo: 'P2-BEM', descripcion: 'Propela Turbina  200 mm eje 2" con Manzana Acero 304SS', precio: 519150.0, bom: [ { descripcion: 'Material Propelas T200', cantidad: 1.0, precioManual: 120000.0 }, { descripcion: 'Barra de 3" * 0,15 m 304SS', cantidad: 0.15, precioManual: 461000.0 }, { descripcion: 'Maquinado de manzana de 3"', cantidad: 1.0, precioManual: 250000.0 }, { descripcion: 'Mecanizado Propelas T200', cantidad: 1.0, precioManual: 50000.0 }, { descripcion: 'SandBlasting T200', cantidad: 1.0, precioManual: 30000.0 } ] },
    { id: 9, categoria: 'PROPELAS', codigo: 'P2-CCM', descripcion: 'Propela Turbina  300 mm eje 1 1/4" con Manzana Acero 304SS', precio: 458100.0, bom: [ { descripcion: 'Material Propelas T300 304SS', cantidad: 1.0, precioManual: 130000.0 }, { descripcion: 'Barra de 2" * 0,15 m 304SS', cantidad: 0.15, precioManual: 154000.0 }, { descripcion: 'Maquinado de manzana de 2"', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'Mecanizado Propelas T300', cantidad: 1.0, precioManual: 70000.0 }, { descripcion: 'SandBlasting T300', cantidad: 1.0, precioManual: 35000.0 } ] },
    { id: 10, categoria: 'PROPELAS', codigo: 'P2-CGC', descripcion: 'Propela Turbina  300 mm eje 3" con Casquete Acero 304SS', precio: 660000.0, bom: [ { descripcion: 'Material Propelas T300', cantidad: 1.0, precioManual: 130000.0 }, { descripcion: 'Material Casquete 3" TURBINA 304SS', cantidad: 1.0, precioManual: 310000.0 }, { descripcion: 'Mecanizado Propelas T300', cantidad: 1.0, precioManual: 150000.0 }, { descripcion: 'SandBlasting T300', cantidad: 1.0, precioManual: 70000.0 } ] },
    { id: 11, categoria: 'PROPELAS', codigo: 'P2-DBM', descripcion: 'Propela Turbina  350 mm eje 1" con Manzana Acero 304SS', precio: 441250.0, bom: [ { descripcion: 'Material Propelas T350', cantidad: 1.0, precioManual: 130000.0 }, { descripcion: 'Barra de 1 1/2" * 0,15 m 304SS', cantidad: 0.15, precioManual: 87000.0 }, { descripcion: 'Maquinado de manzana de 1 1/2"', cantidad: 1.0, precioManual: 178200.0 }, { descripcion: 'Mecanizado Propelas T350', cantidad: 1.0, precioManual: 80000.0 }, { descripcion: 'SandBlasting T350', cantidad: 1.0, precioManual: 40000.0 } ] },
    { id: 12, categoria: 'PROPELAS', codigo: 'P2-DCM', descripcion: 'Propela Turbina  350 mm eje 1 1/4" con Manzana Acero 304SS', precio: 473100.0, bom: [ { descripcion: 'Material Propelas T350', cantidad: 1.0, precioManual: 130000.0 }, { descripcion: 'Barra de 2" * 0,15 m 304SS', cantidad: 0.15, precioManual: 154000.0 }, { descripcion: 'Maquinado de manzana de 2"', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'Mecanizado Propelas T350', cantidad: 1.0, precioManual: 80000.0 }, { descripcion: 'SandBlasting T350', cantidad: 1.0, precioManual: 40000.0 } ] },
    { id: 13, categoria: 'PROPELAS', codigo: 'P2-DCMS', descripcion: 'Propela Turbina  350 mm eje 1 1/4" con Manzana Acero 316SS', precio: 525000.0, bom: [ { descripcion: 'Material Propelas T350 316SS', cantidad: 1.0, precioManual: 169000.0 }, { descripcion: 'Barra de 2" * 0,15 m 316SS', cantidad: 0.15, precioManual: 240000.0 }, { descripcion: 'Maquinado de manzana de 2"', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'Mecanizado Propelas T350', cantidad: 1.0, precioManual: 80000.0 }, { descripcion: 'SandBlasting T350', cantidad: 1.0, precioManual: 40000.0 } ] },
    { id: 14, categoria: 'PROPELAS', codigo: 'P2-DDM', descripcion: 'Propela Turbina 350 mm eje 1 1/2" con Manzana Acero 304SS', precio: 433100.0, bom: [ { descripcion: 'Material Propelas T350', cantidad: 1.0, precioManual: 130000.0 }, { descripcion: 'Barra de 2" * 0,15 m 304SS', cantidad: 0.15, precioManual: 154000.0 }, { descripcion: 'Maquinado de manzana de 2"', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'Mecanizado Propelas T350', cantidad: 1.0, precioManual: 40000.0 }, { descripcion: 'SandBlasting T350', cantidad: 1.0, precioManual: 40000.0 } ] },
    { id: 15, categoria: 'PROPELAS', codigo: 'P2-DDMS', descripcion: 'Propela Turbina 350 mm eje 1 1/2" con Manzana Acero 316SS', precio: 525000.0, bom: [ { descripcion: 'Material Propelas T350 316SS', cantidad: 1.0, precioManual: 169000.0 }, { descripcion: 'Barra de 2" * 0,15 m 304SS', cantidad: 0.15, precioManual: 240000.0 }, { descripcion: 'Maquinado de manzana de 2"', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'Mecanizado Propelas T350', cantidad: 1.0, precioManual: 80000.0 }, { descripcion: 'SandBlasting T350', cantidad: 1.0, precioManual: 40000.0 } ] },
    { id: 16, categoria: 'PROPELAS', codigo: 'P2-DEM', descripcion: 'Propela Turbina 350 mm eje 2" con Manzana Acero 304SS', precio: 569150.0, bom: [ { descripcion: 'Material Propelas T350', cantidad: 1.0, precioManual: 130000.0 }, { descripcion: 'Barra de 3" * 0,15 m 304SS', cantidad: 0.15, precioManual: 461000.0 }, { descripcion: 'Maquinado de manzana de 3"', cantidad: 1.0, precioManual: 250000.0 }, { descripcion: 'Mecanizado Propelas T350', cantidad: 1.0, precioManual: 80000.0 }, { descripcion: 'SandBlasting T350', cantidad: 1.0, precioManual: 40000.0 } ] },
    { id: 17, categoria: 'PROPELAS', codigo: 'P2-GDM', descripcion: 'Propela Turbina 500 mm eje 1 1/2" con Manzana Acero 304SS', precio: 523100.0, bom: [ { descripcion: 'Material Propelas T500 304SS', cantidad: 1.0, precioManual: 150000.0 }, { descripcion: 'Barra de 2" * 0,15 m 304SS', cantidad: 0.15, precioManual: 154000.0 }, { descripcion: 'Maquinado de manzana de 2"', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'Mecanizado Propelas T500', cantidad: 1.0, precioManual: 100000.0 }, { descripcion: 'SandBlasting T500', cantidad: 1.0, precioManual: 50000.0 } ] },
    { id: 18, categoria: 'PROPELAS', codigo: 'P2-GDMS', descripcion: 'Propela Turbina 500 mm eje 1 1/2" con Manzana Acero 316SS', precio: 581000.0, bom: [ { descripcion: 'Material Propelas T500 316SS', cantidad: 1.0, precioManual: 195000.0 }, { descripcion: 'Barra de 2" * 0,15 m 316SS', cantidad: 0.15, precioManual: 240000.0 }, { descripcion: 'Maquinado de manzana de 2"', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'Mecanizado Propelas T500', cantidad: 1.0, precioManual: 100000.0 }, { descripcion: 'SandBlasting T500', cantidad: 1.0, precioManual: 50000.0 } ] },
    { id: 19, categoria: 'PROPELAS', codigo: 'P2-GEM', descripcion: 'Propela Turbina 500 mm eje 2" con Manzana Acero 304SS', precio: 619150.0, bom: [ { descripcion: 'Material Propelas T500', cantidad: 1.0, precioManual: 150000.0 }, { descripcion: 'Barra de 3" * 0,15 m 304SS', cantidad: 0.15, precioManual: 461000.0 }, { descripcion: 'Maquinado de manzana de 3"', cantidad: 1.0, precioManual: 250000.0 }, { descripcion: 'Mecanizado Propelas T500', cantidad: 1.0, precioManual: 100000.0 }, { descripcion: 'SandBlasting T500', cantidad: 1.0, precioManual: 50000.0 } ] },
    { id: 20, categoria: 'PROPELAS', codigo: 'P2-GEMS', descripcion: 'Propela Turbina 500 mm eje 2" con Manzana Acero 316SS', precio: 664150.0, bom: [ { descripcion: 'Material Propelas T500 316SS', cantidad: 1.0, precioManual: 195000.0 }, { descripcion: 'Barra de 3" * 0,15 m 316SS', cantidad: 0.15, precioManual: 461000.0 }, { descripcion: 'Maquinado de manzana de 3"', cantidad: 1.0, precioManual: 250000.0 }, { descripcion: 'Mecanizado Propelas T500', cantidad: 1.0, precioManual: 100000.0 }, { descripcion: 'SandBlasting T500', cantidad: 1.0, precioManual: 50000.0 } ] },
    { id: 21, categoria: 'PROPELAS', codigo: 'P2-GFC', descripcion: 'Propela Turbina 500 mm eje 2 1/2" con Casquete Acero 304SS', precio: 580000.0, bom: [ { descripcion: 'Material Propelas T500 304SS', cantidad: 1.0, precioManual: 150000.0 }, { descripcion: 'CASQUETE 2 1/2" T 304SS', cantidad: 1.0, precioManual: 280000.0 }, { descripcion: 'Mecanizado Propelas T500', cantidad: 1.0, precioManual: 100000.0 }, { descripcion: 'SandBlasting T500', cantidad: 1.0, precioManual: 50000.0 } ] },
    { id: 22, categoria: 'PROPELAS', codigo: 'P2-GFM', descripcion: 'Propela Turbina 500 mm eje 2 1/2" con Manzana Acero 304SS', precio: 649150.0, bom: [ { descripcion: 'Material Propelas T500 304SS', cantidad: 1.0, precioManual: 150000.0 }, { descripcion: 'Barra de 3" * 0,15 m 304SS', cantidad: 0.15, precioManual: 461000.0 }, { descripcion: 'Maquinado de manzana de 3"', cantidad: 1.0, precioManual: 250000.0 }, { descripcion: 'Mecanizado Propelas T500', cantidad: 1.0, precioManual: 130000.0 }, { descripcion: 'SandBlasting T500', cantidad: 1.0, precioManual: 50000.0 } ] },
    { id: 23, categoria: 'PROPELAS', codigo: 'P2-GGC', descripcion: 'Propela Turbina 500 mm eje 3" con Casquete Acero 304SS', precio: 610000.0, bom: [ { descripcion: 'Material Propelas T500', cantidad: 1.0, precioManual: 150000.0 }, { descripcion: 'CASQUETE 3" T 304SS', cantidad: 1.0, precioManual: 310000.0 }, { descripcion: 'Mecanizado Propelas T500', cantidad: 1.0, precioManual: 100000.0 }, { descripcion: 'SandBlasting T500', cantidad: 1.0, precioManual: 50000.0 } ] },
    { id: 24, categoria: 'PROPELAS', codigo: 'P2-GIC', descripcion: 'Propela Turbina 500 mm eje 4" con Casquete Acero 304SS', precio: 640000.0, bom: [ { descripcion: 'Material Propelas T500', cantidad: 1.0, precioManual: 150000.0 }, { descripcion: 'CASQUETE " T 304SS', cantidad: 1.0, precioManual: 340000.0 }, { descripcion: 'Mecanizado Propelas T500', cantidad: 1.0, precioManual: 100000.0 }, { descripcion: 'SandBlasting T500', cantidad: 1.0, precioManual: 50000.0 } ] },
    { id: 25, categoria: 'PROPELAS', codigo: 'P2-HCM', descripcion: 'Propela Turbina 550 mm eje 1 1/4" con Manzana Acero 304SS', precio: 563465.0, bom: [ { descripcion: 'Material Propelas T550', cantidad: 1.0, precioManual: 170000.0 }, { descripcion: 'Barra de 2" * 0,15 m 304SS', cantidad: 0.15, precioManual: 23100.0 }, { descripcion: 'Maquinado de manzana de 2"', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'Mecanizado Propelas T550', cantidad: 1.0, precioManual: 130000.0 }, { descripcion: 'SandBlasting T550', cantidad: 1.0, precioManual: 60000.0 } ] },
    { id: 26, categoria: 'PROPELAS', codigo: 'P2-HDM', descripcion: 'Propela Turbina 550 mm eje 1 1/2" con Manzana Acero 304SS', precio: 679150.0, bom: [ { descripcion: 'Material Propelas T550', cantidad: 1.0, precioManual: 170000.0 }, { descripcion: 'Barra de 3" * 0,15 m 304SS', cantidad: 0.15, precioManual: 461000.0 }, { descripcion: 'Maquinado de manzana de 3"', cantidad: 1.0, precioManual: 250000.0 }, { descripcion: 'Mecanizado Propelas T550', cantidad: 1.0, precioManual: 130000.0 }, { descripcion: 'SandBlasting T550', cantidad: 1.0, precioManual: 60000.0 } ] },
    { id: 27, categoria: 'PROPELAS', codigo: 'P2-HEC', descripcion: 'Propela Turbina 550 mm eje 2" con Casquete Acero 304SS', precio: 610000.0, bom: [ { descripcion: 'Material Propelas T550', cantidad: 1.0, precioManual: 170000.0 }, { descripcion: 'Casquete T 2"', cantidad: 1.0, precioManual: 250000.0 }, { descripcion: 'Mecanizado Propelas T550', cantidad: 1.0, precioManual: 130000.0 }, { descripcion: 'SandBlasting T550', cantidad: 1.0, precioManual: 60000.0 } ] },
    { id: 28, categoria: 'PROPELAS', codigo: 'P2-HEM', descripcion: 'Propela Turbina 550 mm eje 2" con manzana Acero 304SS', precio: 679150.0, bom: [ { descripcion: 'Material Propelas T550', cantidad: 1.0, precioManual: 170000.0 }, { descripcion: 'Barra de 3" * 0,15 m 304SS', cantidad: 0.15, precioManual: 461000.0 }, { descripcion: 'Maquinado de manzana de 3"', cantidad: 1.0, precioManual: 250000.0 }, { descripcion: 'Mecanizado Propelas T550', cantidad: 1.0, precioManual: 130000.0 }, { descripcion: 'SandBlasting T550', cantidad: 1.0, precioManual: 60000.0 } ] },
    { id: 29, categoria: 'PROPELAS', codigo: 'P2-HFM', descripcion: 'Propela Turbina 550 mm eje 2 1/2" con manzana Acero 304SS', precio: 679150.0, bom: [ { descripcion: 'Material Propelas T550 304SS', cantidad: 1.0, precioManual: 170000.0 }, { descripcion: 'Barra de 3" * 0,15 m 304SS', cantidad: 0.15, precioManual: 461000.0 }, { descripcion: 'Maquinado de manzana de 3"', cantidad: 1.0, precioManual: 250000.0 }, { descripcion: 'Mecanizado Propelas T550', cantidad: 1.0, precioManual: 130000.0 }, { descripcion: 'SandBlasting T550', cantidad: 1.0, precioManual: 60000.0 } ] },
    { id: 30, categoria: 'PROPELAS', codigo: 'P2-HFMS', descripcion: 'Propela Turbina 550 mm eje 2 1/2" con manzana Acero 316SS', precio: 730150.0, bom: [ { descripcion: 'Material Propelas T550 316SS', cantidad: 1.0, precioManual: 221000.0 }, { descripcion: 'Barra de 3" * 0,15 m 316SS', cantidad: 0.15, precioManual: 461000.0 }, { descripcion: 'Maquinado de manzana de 3"', cantidad: 1.0, precioManual: 250000.0 }, { descripcion: 'Mecanizado Propelas T550', cantidad: 1.0, precioManual: 130000.0 }, { descripcion: 'SandBlasting T550', cantidad: 1.0, precioManual: 60000.0 } ] },
    { id: 31, categoria: 'PROPELAS', codigo: 'P2-HGC', descripcion: 'Propela Turbina 550 mm eje 3" con Casquete Acero 304SS', precio: 750000.0, bom: [ { descripcion: 'Material Propelas T550', cantidad: 1.0, precioManual: 170000.0 }, { descripcion: 'Material Casquete 3" TURBINA 304SS', cantidad: 1.0, precioManual: 310000.0 }, { descripcion: 'DOBLADO CASQUETE PEQUEÑO', cantidad: 1.0, precioManual: 80000.0 }, { descripcion: 'Mecanizado Propelas T550', cantidad: 1.0, precioManual: 130000.0 }, { descripcion: 'SandBlasting T550', cantidad: 1.0, precioManual: 60000.0 } ] },
    { id: 32, categoria: 'PROPELAS', codigo: 'P2-JDM', descripcion: 'Propela Turbina 700 mm eje 1 1/2" con Manzana Acero 304SS', precio: 779150.0, bom: [ { descripcion: 'Material Propelas T700 304SS', cantidad: 1.0, precioManual: 230000.0 }, { descripcion: 'Barra de 3" * 0,15 m 304SS', cantidad: 0.15, precioManual: 461000.0 }, { descripcion: 'Maquinado de manzana de 3"', cantidad: 1.0, precioManual: 250000.0 }, { descripcion: 'Mecanizado Propelas T700', cantidad: 1.0, precioManual: 160000.0 }, { descripcion: 'SandBlasting T700', cantidad: 1.0, precioManual: 70000.0 } ] },
    { id: 33, categoria: 'PROPELAS', codigo: 'P2-JEM', descripcion: 'Propela Turbina 700 mm eje 2" con Manzana Acero 304SS', precio: 779150.0, bom: [ { descripcion: 'Material Propelas T700', cantidad: 1.0, precioManual: 230000.0 }, { descripcion: 'Barra de 3" * 0,15 m 304SS', cantidad: 0.15, precioManual: 461000.0 }, { descripcion: 'Maquinado de manzana de 3"', cantidad: 1.0, precioManual: 250000.0 }, { descripcion: 'Mecanizado Propelas T700', cantidad: 1.0, precioManual: 160000.0 }, { descripcion: 'SandBlasting T700', cantidad: 1.0, precioManual: 70000.0 } ] },
    { id: 34, categoria: 'PROPELAS', codigo: 'P2-JFC', descripcion: 'Propela Turbina 700 mm eje 2 1/2" con Casquete Acero 304SS', precio: 740000.0, bom: [ { descripcion: 'Material Propelas T700', cantidad: 1.0, precioManual: 230000.0 }, { descripcion: 'Material Casquete 2 1/2" TURBINA 304SS', cantidad: 1.0, precioManual: 280000.0 }, { descripcion: 'Mecanizado Propelas T700', cantidad: 1.0, precioManual: 160000.0 }, { descripcion: 'SandBlasting T700', cantidad: 1.0, precioManual: 70000.0 } ] },
    { id: 35, categoria: 'PROPELAS', codigo: 'P2-JGC', descripcion: 'Propela Turbina 700 mm eje 3" con Casquete Acero 304SS', precio: 770000.0, bom: [ { descripcion: 'Material Propelas T700', cantidad: 1.0, precioManual: 230000.0 }, { descripcion: 'Material Casquete 3" TURBINA 304SS', cantidad: 1.0, precioManual: 310000.0 }, { descripcion: 'Mecanizado Propelas T700', cantidad: 1.0, precioManual: 160000.0 }, { descripcion: 'SandBlasting T700', cantidad: 1.0, precioManual: 70000.0 } ] },
    { id: 36, categoria: 'PROPELAS', codigo: 'P2-JIC', descripcion: 'Propela Turbina 700 mm eje 4" con Casquete Acero 304SS', precio: 800000.0, bom: [ { descripcion: 'Material Propelas T700', cantidad: 1.0, precioManual: 230000.0 }, { descripcion: 'Material Casquete 4" TURBINA 304SS', cantidad: 1.0, precioManual: 340000.0 }, { descripcion: 'Mecanizado Propelas T700', cantidad: 1.0, precioManual: 160000.0 }, { descripcion: 'SandBlasting T700', cantidad: 1.0, precioManual: 70000.0 } ] },
    { id: 37, categoria: 'PROPELAS', codigo: 'P2-JICS', descripcion: 'Propela Turbina 700 mm eje 4" con Casquete Acero 316SS', precio: 889000.0, bom: [ { descripcion: 'Material Propelas T700 316SS', cantidad: 1.0, precioManual: 299000.0 }, { descripcion: 'Material Casquete 4" TURBINA 316SS', cantidad: 1.0, precioManual: 360000.0 }, { descripcion: 'Mecanizado Propelas T700', cantidad: 1.0, precioManual: 160000.0 }, { descripcion: 'SandBlasting T700', cantidad: 1.0, precioManual: 70000.0 } ] },
    { id: 38, categoria: 'PROPELAS', codigo: 'P2-KDM', descripcion: 'Propela Turbina 800 mm eje 1 1/2" con Manzana Acero 304SS', precio: 763100.0, bom: [ { descripcion: 'Material Propelas T800', cantidad: 1.0, precioManual: 260000.0 }, { descripcion: 'Barra de 2" * 0,15 m 304SS', cantidad: 0.15, precioManual: 154000.0 }, { descripcion: 'Maquinado de manzana de 2"', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'Mecanizado Propelas T800', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'SandBlasting T800', cantidad: 1.0, precioManual: 80000.0 } ] },
    { id: 39, categoria: 'PROPELAS', codigo: 'P2-KEC', descripcion: 'Propela Turbina 800 mm eje 2" con Casquete Acero 304SS', precio: 790000.0, bom: [ { descripcion: 'Material Propelas T800 304SS', cantidad: 1.0, precioManual: 260000.0 }, { descripcion: 'Material Casquete 2" TURBINA 304SS', cantidad: 1.0, precioManual: 250000.0 }, { descripcion: 'Mecanizado Propelas T800', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'SandBlasting T800', cantidad: 1.0, precioManual: 80000.0 } ] },
    { id: 40, categoria: 'PROPELAS', codigo: 'P2-KEM', descripcion: 'Propela Turbina 800 mm eje 2" con Manzana Acero 304SS', precio: 859150.0, bom: [ { descripcion: 'Material Propelas T800', cantidad: 1.0, precioManual: 260000.0 }, { descripcion: 'Barra de 3" * 0,15 m 304SS', cantidad: 0.15, precioManual: 461000.0 }, { descripcion: 'Maquinado de manzana de 3"', cantidad: 1.0, precioManual: 250000.0 }, { descripcion: 'Mecanizado Propelas T800', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'SandBlasting T800', cantidad: 1.0, precioManual: 80000.0 } ] },
    { id: 41, categoria: 'PROPELAS', codigo: 'P2-KFC', descripcion: 'Propela Turbina 800 mm eje 2 1/2" con Casquete Acero 304SS', precio: 820000.0, bom: [ { descripcion: 'Material Propelas T800', cantidad: 1.0, precioManual: 260000.0 }, { descripcion: 'Material Casquete 2 1/2" TURBINA 304SS', cantidad: 1.0, precioManual: 280000.0 }, { descripcion: 'Mecanizado Propelas T800', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'SandBlasting T800', cantidad: 1.0, precioManual: 80000.0 } ] },
    { id: 42, categoria: 'PROPELAS', codigo: 'P2-KGC', descripcion: 'Propela Turbina 800 mm eje 3" con Casquete Acero 304SS', precio: 850000.0, bom: [ { descripcion: 'Material Propelas T800', cantidad: 1.0, precioManual: 260000.0 }, { descripcion: 'Material Casquete 3" TURBINA 304SS', cantidad: 1.0, precioManual: 310000.0 }, { descripcion: 'Mecanizado Propelas T800', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'SandBlasting T800', cantidad: 1.0, precioManual: 80000.0 } ] },
    { id: 43, categoria: 'PROPELAS', codigo: 'P2-KIC', descripcion: 'Propela Turbina 800 mm eje 4" con Casquete Acero 304SS', precio: 880000.0, bom: [ { descripcion: 'Material Propelas T800', cantidad: 1.0, precioManual: 260000.0 }, { descripcion: 'Material Casquete 4" TURBINA 304SS', cantidad: 1.0, precioManual: 340000.0 }, { descripcion: 'Mecanizado Propelas T800', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'SandBlasting T800', cantidad: 1.0, precioManual: 80000.0 } ] },
    { id: 44, categoria: 'PROPELAS', codigo: 'P2-KJC', descripcion: 'Propela Turbina 800 mm eje 6" con Casquete Acero 304SS', precio: 920000.0, bom: [ { descripcion: 'Material Propelas T800', cantidad: 1.0, precioManual: 260000.0 }, { descripcion: 'Material Casquete 6" TURBINA 304SS', cantidad: 1.0, precioManual: 380000.0 }, { descripcion: 'Mecanizado Propelas T800', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'SandBlasting T800', cantidad: 1.0, precioManual: 80000.0 } ] },
    { id: 45, categoria: 'PROPELAS', codigo: 'P2-KJCS', descripcion: 'Propela Turbina 800 mm eje 6" con Casquete Acero 316SS', precio: 1028000.0, bom: [ { descripcion: 'Material Propelas T800 316SS', cantidad: 1.0, precioManual: 338000.0 }, { descripcion: 'Material Casquete 6" TURBINA 316SS', cantidad: 1.0, precioManual: 410000.0 }, { descripcion: 'Mecanizado Propelas T800', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'SandBlasting T800', cantidad: 1.0, precioManual: 80000.0 } ] },
    { id: 46, categoria: 'PROPELAS', codigo: 'P2-KMC', descripcion: 'Propela Turbina 800 mm eje 5" con Casquete Acero 304SS', precio: 900000.0, bom: [ { descripcion: 'Material Propelas T800', cantidad: 1.0, precioManual: 260000.0 }, { descripcion: 'Material Casquete 5" TURBINA 304SS', cantidad: 1.0, precioManual: 360000.0 }, { descripcion: 'Mecanizado Propelas T800', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'SandBlasting T800', cantidad: 1.0, precioManual: 80000.0 } ] },
    { id: 47, categoria: 'PROPELAS', codigo: 'P2-LGC', descripcion: 'Propela Turbina 1000 mm eje 3" con Casquete Acero 304SS', precio: 1080000.0, bom: [ { descripcion: 'Material Propelas T1000 304SS', cantidad: 1.0, precioManual: 320000.0 }, { descripcion: 'Material Casquete 3" TURBINA 304SS', cantidad: 1.0, precioManual: 310000.0 }, { descripcion: 'Mecanizado Propelas T1000', cantidad: 1.0, precioManual: 350000.0 }, { descripcion: 'SandBlasting T1000', cantidad: 1.0, precioManual: 100000.0 } ] },
    { id: 48, categoria: 'PROPELAS', codigo: 'P2-LIC', descripcion: 'Propela Turbina 1000 mm eje 4" con Casquete Acero 304SS', precio: 1110000.0, bom: [ { descripcion: 'Material Propelas T1000', cantidad: 1.0, precioManual: 320000.0 }, { descripcion: 'Material Casquete 4" TURBINA 304SS', cantidad: 1.0, precioManual: 340000.0 }, { descripcion: 'Mecanizado Propelas T1000', cantidad: 1.0, precioManual: 350000.0 }, { descripcion: 'SandBlasting T1000', cantidad: 1.0, precioManual: 100000.0 } ] },
    { id: 49, categoria: 'PROPELAS', codigo: 'P2-LICS', descripcion: 'Propela Turbina 1000 mm eje 4" con Casquete Acero 316SS', precio: 1215000.0, bom: [ { descripcion: 'Material Propelas T1000 316SS', cantidad: 1.0, precioManual: 405000.0 }, { descripcion: 'Material Casquete 4" TURBINA 316SS', cantidad: 1.0, precioManual: 360000.0 }, { descripcion: 'Mecanizado Propelas T1000', cantidad: 1.0, precioManual: 350000.0 }, { descripcion: 'SandBlasting T1000', cantidad: 1.0, precioManual: 100000.0 } ] },
    { id: 50, categoria: 'PROPELAS', codigo: 'P2-LJC', descripcion: 'Propela Turbina 1000 mm eje 6" con Casquete Acero 304SS', precio: 1150000.0, bom: [ { descripcion: 'Material Propelas T1000', cantidad: 1.0, precioManual: 320000.0 }, { descripcion: 'Material Casquete 6" TURBINA 304SS', cantidad: 1.0, precioManual: 380000.0 }, { descripcion: 'Mecanizado Propelas T1000', cantidad: 1.0, precioManual: 350000.0 }, { descripcion: 'SandBlasting T1000', cantidad: 1.0, precioManual: 100000.0 } ] },
    { id: 51, categoria: 'PROPELAS', codigo: 'P2-MGCS', descripcion: 'Propela Turbina 1200 mm eje 3" con Casquete Acero 316SS', precio: 960000.0, bom: [ { descripcion: 'Material Propelas T1200 316SS', cantidad: 1.0, precioManual: 410000.0 }, { descripcion: 'CASQUETE  3" TURBINA 316SS', cantidad: 1.0, precioManual: 310000.0 }, { descripcion: 'Mecanizado Propelas T1200', cantidad: 1.0, precioManual: 120000.0 }, { descripcion: 'SandBlasting T1200', cantidad: 1.0, precioManual: 120000.0 } ] },
    { id: 52, categoria: 'PROPELAS', codigo: 'P2-MICS', descripcion: 'Propela Turbina 1200 mm eje 4" con Casquete Acero 316SS', precio: 1270000.0, bom: [ { descripcion: 'Material Propelas T1200 316SS', cantidad: 1.0, precioManual: 410000.0 }, { descripcion: 'CASQUETE  4" TURBINA 316SS', cantidad: 1.0, precioManual: 360000.0 }, { descripcion: 'Mecanizado Propelas T1200', cantidad: 1.0, precioManual: 380000.0 }, { descripcion: 'SandBlasting T1200', cantidad: 1.0, precioManual: 120000.0 } ] },
    { id: 53, categoria: 'PROPELAS', codigo: 'P2-XDM', descripcion: 'Propela Turbina 900 mm eje 1 1/2" con Manzana Acero 304SS', precio: 923100.0, bom: [ { descripcion: 'Material Propelas T900', cantidad: 1.0, precioManual: 310000.0 }, { descripcion: 'Barra de 2" * 0,15 m 304SS', cantidad: 0.15, precioManual: 154000.0 }, { descripcion: 'Maquinado de manzana de 2"', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'Mecanizado Propelas T900', cantidad: 1.0, precioManual: 300000.0 }, { descripcion: 'SandBlasting T900', cantidad: 1.0, precioManual: 90000.0 } ] },
    { id: 54, categoria: 'PROPELAS', codigo: 'P2-XGC', descripcion: 'Propela Turbina 900 mm eje 3" con Casquete Acero 304SS', precio: 1010000.0, bom: [ { descripcion: 'Material Propelas T900', cantidad: 1.0, precioManual: 310000.0 }, { descripcion: 'Material Casquete 3" TURBINA 304SS', cantidad: 1.0, precioManual: 310000.0 }, { descripcion: 'Mecanizado Propelas T900', cantidad: 1.0, precioManual: 300000.0 }, { descripcion: 'SandBlasting T900', cantidad: 1.0, precioManual: 90000.0 } ] },
    { id: 55, categoria: 'PROPELAS', codigo: 'P2-XGCS', descripcion: 'Propela Turbina 900 mm eje 3" con Casquete Acero 316SS', precio: 1165000.0, bom: [ { descripcion: 'Material Propelas T900', cantidad: 1.0, precioManual: 403000.0 }, { descripcion: 'Material Casquete 3" TURBINA 304SS', cantidad: 1.0, precioManual: 372000.0 }, { descripcion: 'Mecanizado Propelas T900', cantidad: 1.0, precioManual: 300000.0 }, { descripcion: 'SandBlasting T900', cantidad: 1.0, precioManual: 90000.0 } ] },
    { id: 56, categoria: 'PROPELAS', codigo: 'P2-XMC', descripcion: 'Propela Turbina 900 mm eje 5" con Casquete Acero 304SS', precio: 1060000.0, bom: [ { descripcion: 'Material Propelas T900', cantidad: 1.0, precioManual: 310000.0 }, { descripcion: 'Material Casquete 5" TURBINA 304SS', cantidad: 1.0, precioManual: 360000.0 }, { descripcion: 'Mecanizado Propelas T900', cantidad: 1.0, precioManual: 300000.0 }, { descripcion: 'SandBlasting T900', cantidad: 1.0, precioManual: 90000.0 } ] },
    { id: 57, categoria: 'PROPELAS', codigo: 'P3-BBM', descripcion: 'Propela Tripala 200 mm eje 1" con Manzana Acero 304SS', precio: 436250.0, bom: [ { descripcion: 'Material Propelas CT200', cantidad: 1.0, precioManual: 95000.0 }, { descripcion: 'Barra de 1 1/2" * 0,15 m 304SS', cantidad: 0.15, precioManual: 87000.0 }, { descripcion: 'Maquinado de manzana de 1 1/2"', cantidad: 1.0, precioManual: 178200.0 }, { descripcion: 'Mecanizado Propelas CT200', cantidad: 1.0, precioManual: 120000.0 }, { descripcion: 'SandBlasting CT200', cantidad: 1.0, precioManual: 30000.0 } ] },
    { id: 58, categoria: 'PROPELAS', codigo: 'P3-BBMS', descripcion: 'Propela Tripala 200 mm eje 1" con Manzana Acero 316SS', precio: 482200.0, bom: [ { descripcion: 'Material Propelas CT200 316SS', cantidad: 1.0, precioManual: 133000.0 }, { descripcion: 'Barra de 1 1/2" * 0,15 m 316SS', cantidad: 0.15, precioManual: 140000.0 }, { descripcion: 'Maquinado de manzana de 1 1/2"', cantidad: 1.0, precioManual: 178200.0 }, { descripcion: 'Mecanizado Propelas CT200', cantidad: 1.0, precioManual: 120000.0 }, { descripcion: 'SandBlasting CT200', cantidad: 1.0, precioManual: 30000.0 } ] },
    { id: 59, categoria: 'PROPELAS', codigo: 'P3-BCM', descripcion: 'Propela Tripala 200 mm eje 1 1/4" con Manzana Acero 304SS', precio: 468100.0, bom: [ { descripcion: 'Material Propelas CT200 304SS', cantidad: 1.0, precioManual: 95000.0 }, { descripcion: 'Barra de 2" * 0,15 m 304SS', cantidad: 0.15, precioManual: 154000.0 }, { descripcion: 'Maquinado de manzana de 2"', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'Mecanizado Propelas CT200', cantidad: 1.0, precioManual: 120000.0 }, { descripcion: 'SandBlasting CT200', cantidad: 1.0, precioManual: 30000.0 } ] },
    { id: 60, categoria: 'PROPELAS', codigo: 'P3-CBM', descripcion: 'Propela Tripala 300 mm eje 1" con Manzana Acero 304SS', precio: 451250.0, bom: [ { descripcion: 'Material Propelas CT300', cantidad: 1.0, precioManual: 105000.0 }, { descripcion: 'Barra de 1 1/2" * 0,15 m 304SS', cantidad: 0.15, precioManual: 87000.0 }, { descripcion: 'Maquinado de manzana de 1 1/2"', cantidad: 1.0, precioManual: 178200.0 }, { descripcion: 'Mecanizado Propelas CT300', cantidad: 1.0, precioManual: 120000.0 }, { descripcion: 'SandBlasting CT300', cantidad: 1.0, precioManual: 35000.0 } ] },
    { id: 61, categoria: 'PROPELAS', codigo: 'P3-CBMS', descripcion: 'Propela Tripala 300 mm eje 1" con Manzana Acero 316SS', precio: 501200.0, bom: [ { descripcion: 'Material Propelas CT300 316SS', cantidad: 1.0, precioManual: 147000.0 }, { descripcion: 'Barra de 1 1/2" * 0,15 m 316SS', cantidad: 0.15, precioManual: 140000.0 }, { descripcion: 'Maquinado de manzana de 1 1/2"', cantidad: 1.0, precioManual: 178200.0 }, { descripcion: 'Mecanizado Propelas CT300', cantidad: 1.0, precioManual: 120000.0 }, { descripcion: 'SandBlasting CT300', cantidad: 1.0, precioManual: 35000.0 } ] },
    { id: 62, categoria: 'PROPELAS', codigo: 'P3-CCM', descripcion: 'Propela Tripala 300 mm eje 1 1/4" con Manzana Acero 304SS', precio: 483100.0, bom: [ { descripcion: 'Material Propelas CT300 304SS', cantidad: 1.0, precioManual: 105000.0 }, { descripcion: 'Barra de 2" * 0,15 m 304SS', cantidad: 0.15, precioManual: 154000.0 }, { descripcion: 'Maquinado de manzana de 2"', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'Mecanizado Propelas CT300', cantidad: 1.0, precioManual: 120000.0 }, { descripcion: 'SandBlasting CT300', cantidad: 1.0, precioManual: 35000.0 } ] },
    { id: 63, categoria: 'PROPELAS', codigo: 'P3-CCMS', descripcion: 'Propela Tripala 300 mm eje 1 1/4" con Manzana Acero 316SS', precio: 538000.0, bom: [ { descripcion: 'Material Propelas CT300 316SS', cantidad: 1.0, precioManual: 147000.0 }, { descripcion: 'Barra de 2" * 0,15 m 316SS', cantidad: 0.15, precioManual: 240000.0 }, { descripcion: 'Maquinado de manzana de 2"', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'Mecanizado Propelas CT300', cantidad: 1.0, precioManual: 120000.0 }, { descripcion: 'SandBlasting CT300', cantidad: 1.0, precioManual: 35000.0 } ] },
    { id: 64, categoria: 'PROPELAS', codigo: 'P3-CDM', descripcion: 'Propela Tripala 300 mm eje 1 1/2" con Manzana Acero 304SS', precio: 483100.0, bom: [ { descripcion: 'Material Propelas CT300 304SS', cantidad: 1.0, precioManual: 105000.0 }, { descripcion: 'Barra de 2" * 0,15 m 304SS', cantidad: 0.15, precioManual: 154000.0 }, { descripcion: 'Maquinado de manzana de 2"', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'Mecanizado Propelas CT300', cantidad: 1.0, precioManual: 120000.0 }, { descripcion: 'SandBlasting CT300', cantidad: 1.0, precioManual: 35000.0 } ] },
    { id: 65, categoria: 'PROPELAS', codigo: 'P3-CEC', descripcion: 'Propela Tripala 300 mm eje 2" con Casquete Acero 304SS', precio: 500000.0, bom: [ { descripcion: 'Material Propelas CT300 304SS', cantidad: 1.0, precioManual: 105000.0 }, { descripcion: 'CASQUETE  2" CT 304SS', cantidad: 1.0, precioManual: 240000.0 }, { descripcion: 'Mecanizado Propelas CT300', cantidad: 1.0, precioManual: 120000.0 }, { descripcion: 'SandBlasting CT300', cantidad: 1.0, precioManual: 35000.0 } ] },
    { id: 66, categoria: 'PROPELAS', codigo: 'P3-EBM', descripcion: 'Propela Tripala 400 mm eje 1" con Manzana Acero 304SS', precio: 476250.0, bom: [ { descripcion: 'Material Propelas CT400', cantidad: 1.0, precioManual: 120000.0 }, { descripcion: 'Barra de 1 1/2" * 0,15 m 304SS', cantidad: 0.15, precioManual: 87000.0 }, { descripcion: 'Maquinado de manzana de 1 1/2"', cantidad: 1.0, precioManual: 178200.0 }, { descripcion: 'Mecanizado Propelas CT400', cantidad: 1.0, precioManual: 120000.0 }, { descripcion: 'SandBlasting CT400', cantidad: 1.0, precioManual: 45000.0 } ] },
    { id: 67, categoria: 'PROPELAS', codigo: 'P3-EBMS', descripcion: 'Propela Tripala 400 mm eje 1" con Manzana Acero 316SS', precio: 532200.0, bom: [ { descripcion: 'Material Propelas CT400 316SS', cantidad: 1.0, precioManual: 168000.0 }, { descripcion: 'Barra de 1 1/2" * 0,15 m 316SS', cantidad: 0.15, precioManual: 140000.0 }, { descripcion: 'Maquinado de manzana de 1 1/2"', cantidad: 1.0, precioManual: 178200.0 }, { descripcion: 'Mecanizado Propelas CT400', cantidad: 1.0, precioManual: 120000.0 }, { descripcion: 'SandBlasting CT400', cantidad: 1.0, precioManual: 45000.0 } ] },
    { id: 68, categoria: 'PROPELAS', codigo: 'P3-ECM', descripcion: 'Propela Tripala 400 mm eje 1 1/4" con Manzana Acero 304SS', precio: 515800.0, bom: [ { descripcion: 'Material Propelas CT400 304SS', cantidad: 1.0, precioManual: 120000.0 }, { descripcion: 'Barra de 2" * 0,15 m 304SS', cantidad: 0.2, precioManual: 154000.0 }, { descripcion: 'Maquinado de manzana de 2"', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'Mecanizado Propelas CT400', cantidad: 1.0, precioManual: 120000.0 }, { descripcion: 'SandBlasting CT400', cantidad: 1.0, precioManual: 45000.0 } ] },
    { id: 69, categoria: 'PROPELAS', codigo: 'P3-ECMS', descripcion: 'Propela Tripala 400 mm eje 1 1/4" con Manzana Acero 316SS', precio: 581000.0, bom: [ { descripcion: 'Material Propelas CT400 316SS', cantidad: 1.0, precioManual: 168000.0 }, { descripcion: 'Barra de 2" * 0,15 m 316SS', cantidad: 0.2, precioManual: 240000.0 }, { descripcion: 'Maquinado de manzana de 2"', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'Mecanizado Propelas CT400', cantidad: 1.0, precioManual: 120000.0 }, { descripcion: 'SandBlasting CT400', cantidad: 1.0, precioManual: 45000.0 } ] },
    { id: 70, categoria: 'PROPELAS', codigo: 'P3-EDC', descripcion: 'Propela Tripala 400 mm eje 1 1/2" con Casquete Acero  304SS', precio: 515000.0, bom: [ { descripcion: 'Material Propelas CT400 304SS', cantidad: 1.0, precioManual: 120000.0 }, { descripcion: 'CASQUE4TE 1 1/2" 304SS', cantidad: 1.0, precioManual: 230000.0 }, { descripcion: 'Mecanizado Propelas CT400', cantidad: 1.0, precioManual: 120000.0 }, { descripcion: 'SandBlasting CT400', cantidad: 1.0, precioManual: 45000.0 } ] },
    { id: 71, categoria: 'PROPELAS', codigo: 'P3-EDM', descripcion: 'Propela Tripala 400 mm eje 1 1/2" con Manzana Acero  304SS', precio: 515800.0, bom: [ { descripcion: 'Material Propelas CT400 304SS', cantidad: 1.0, precioManual: 120000.0 }, { descripcion: 'Barra de 2" * 0,15 m 304SS', cantidad: 0.2, precioManual: 154000.0 }, { descripcion: 'Maquinado de manzana de 2"', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'Mecanizado Propelas CT400', cantidad: 1.0, precioManual: 120000.0 }, { descripcion: 'SandBlasting CT400', cantidad: 1.0, precioManual: 45000.0 } ] },
    { id: 72, categoria: 'PROPELAS', codigo: 'P3-EEC', descripcion: 'Propela Tripala 400 mm eje 2" con Casquete Acero 304SS', precio: 605000.0, bom: [ { descripcion: 'Material Propelas CT400 304SS', cantidad: 1.0, precioManual: 120000.0 }, { descripcion: 'CASQUETE  2" TRIPALA 304SS', cantidad: 1.0, precioManual: 240000.0 }, { descripcion: 'Mecanizado Propelas CT400', cantidad: 1.0, precioManual: 120000.0 }, { descripcion: 'Doblado Casquete Pequeño', cantidad: 1.0, precioManual: 80000.0 }, { descripcion: 'SandBlasting CT400', cantidad: 1.0, precioManual: 45000.0 } ] },
    { id: 73, categoria: 'PROPELAS', codigo: 'P3-EEM', descripcion: 'Propela Tripala 400 mm eje 2" con Manzana Acero 304SS', precio: 627200.0, bom: [ { descripcion: 'Material Propelas CT400 304SS', cantidad: 1.0, precioManual: 120000.0 }, { descripcion: 'Barra de 3" * 0,15 m 304SS', cantidad: 0.2, precioManual: 461000.0 }, { descripcion: 'Maquinado de manzana de 3"', cantidad: 1.0, precioManual: 250000.0 }, { descripcion: 'Mecanizado Propelas CT400', cantidad: 1.0, precioManual: 120000.0 }, { descripcion: 'SandBlasting CT400', cantidad: 1.0, precioManual: 45000.0 } ] },
    { id: 74, categoria: 'PROPELAS', codigo: 'P3-EFC', descripcion: 'Propela Tripala 400 mm eje 2 1/2" con Casquete Acero 304SS', precio: 625000.0, bom: [ { descripcion: 'Material Propelas CT400 304SS', cantidad: 1.0, precioManual: 120000.0 }, { descripcion: 'CASQUETE 2 1/2" TRIPALA 304SS', cantidad: 1.0, precioManual: 260000.0 }, { descripcion: 'Mecanizado Propelas CT400', cantidad: 1.0, precioManual: 120000.0 }, { descripcion: 'SandBlasting CT400', cantidad: 1.0, precioManual: 45000.0 }, { descripcion: 'Mecanizado Casquete Pequeño', cantidad: 1.0, precioManual: 80000.0 } ] },
    { id: 75, categoria: 'PROPELAS', codigo: 'P3-GBM', descripcion: 'Propela Tripala 500 mm eje 1" con Manzana Acero 304SS', precio: 541250.0, bom: [ { descripcion: 'Material Propelas CT500', cantidad: 1.0, precioManual: 150000.0 }, { descripcion: 'Barra de 1 1/2" * 0,15 m 304SS', cantidad: 0.15, precioManual: 87000.0 }, { descripcion: 'Maquinado de manzana de 1 1/2"', cantidad: 1.0, precioManual: 178200.0 }, { descripcion: 'Mecanizado Propelas CT500', cantidad: 1.0, precioManual: 150000.0 }, { descripcion: 'SandBlasting CT500', cantidad: 1.0, precioManual: 50000.0 } ] },
    { id: 76, categoria: 'PROPELAS', codigo: 'P3-GCM', descripcion: 'Propela Tripala 500 mm eje 1 1/4" con Manzana Acero 304SS', precio: 573100.0, bom: [ { descripcion: 'Material Propelas CT500', cantidad: 1.0, precioManual: 150000.0 }, { descripcion: 'Barra de 2" * 0,15 m 304SS', cantidad: 0.15, precioManual: 154000.0 }, { descripcion: 'Maquinado de manzana de 2"', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'Mecanizado Propelas CT500', cantidad: 1.0, precioManual: 150000.0 }, { descripcion: 'SandBlasting CT500', cantidad: 1.0, precioManual: 50000.0 } ] },
    { id: 77, categoria: 'PROPELAS', codigo: 'P3-GDC', descripcion: 'Propela Tripala 500 mm eje 1 1/2" con casquete 304SS', precio: 655000.0, bom: [ { descripcion: 'Material Propelas CT500', cantidad: 1.0, precioManual: 150000.0 }, { descripcion: 'CASQUETE  1 1/2" TRIPALA 304S', cantidad: 1.0, precioManual: 230000.0 }, { descripcion: 'Mecanizado Propelas CT500', cantidad: 1.0, precioManual: 150000.0 }, { descripcion: 'Doblado casquete CT 1 1/2"', cantidad: 1.0, precioManual: 75000.0 }, { descripcion: 'SandBlasting CT500', cantidad: 1.0, precioManual: 50000.0 } ] },
    { id: 78, categoria: 'PROPELAS', codigo: 'P3-GDCS', descripcion: 'Propela Tripala 500 mm eje 1 1/2" con casquete 316SS', precio: 745000.0, bom: [ { descripcion: 'Material Propelas CT500', cantidad: 1.0, precioManual: 210000.0 }, { descripcion: 'CASQUETE  1 1/2" TRIPALA 316SS', cantidad: 1.0, precioManual: 260000.0 }, { descripcion: 'Mecanizado Propelas CT500', cantidad: 1.0, precioManual: 150000.0 }, { descripcion: 'Doblado casquete CT 1 1/2"', cantidad: 1.0, precioManual: 75000.0 }, { descripcion: 'SandBlasting CT500', cantidad: 1.0, precioManual: 50000.0 } ] },
    { id: 79, categoria: 'PROPELAS', codigo: 'P3-GDM', descripcion: 'Propela Tripala 500 mm eje 1 1/2" con Manzana Acero 304SS', precio: 573100.0, bom: [ { descripcion: 'Material Propelas CT500', cantidad: 1.0, precioManual: 150000.0 }, { descripcion: 'Barra de 2" * 0,15 m 304SS', cantidad: 0.15, precioManual: 154000.0 }, { descripcion: 'Maquinado de manzana de 2"', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'Mecanizado Propelas CT500', cantidad: 1.0, precioManual: 150000.0 }, { descripcion: 'SandBlasting CT500', cantidad: 1.0, precioManual: 50000.0 } ] },
    { id: 80, categoria: 'PROPELAS', codigo: 'P3-GDMS', descripcion: 'Propela Tripala 500 mm eje 1 1/2" con Manzana Acero 316SS', precio: 646000.0, bom: [ { descripcion: 'Material Propelas CT500 316SS', cantidad: 1.0, precioManual: 210000.0 }, { descripcion: 'Barra de 2" * 0,15 m 316SS', cantidad: 0.15, precioManual: 240000.0 }, { descripcion: 'Maquinado de manzana de 2"', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'Mecanizado Propelas CT500', cantidad: 1.0, precioManual: 150000.0 }, { descripcion: 'SandBlasting CT500', cantidad: 1.0, precioManual: 50000.0 } ] },
    { id: 81, categoria: 'PROPELAS', codigo: 'P3-GEC', descripcion: 'Propela Tripala 500 mm eje 2" con Casquete Acero 304SS', precio: 665000.0, bom: [ { descripcion: 'Material Propelas CT500 304SS', cantidad: 1.0, precioManual: 150000.0 }, { descripcion: 'CASQUETE  2" TRIPALA 304SS', cantidad: 1.0, precioManual: 240000.0 }, { descripcion: 'Mecanizado Propelas CT500', cantidad: 1.0, precioManual: 150000.0 }, { descripcion: 'Doblado casquete CT 2"', cantidad: 1.0, precioManual: 75000.0 }, { descripcion: 'SandBlasting CT500', cantidad: 1.0, precioManual: 50000.0 } ] },
    { id: 82, categoria: 'PROPELAS', codigo: 'P3-GECS', descripcion: 'Propela Tripala 500 mm eje 2" con Casquete Acero 316SS', precio: 745000.0, bom: [ { descripcion: 'Material Propelas CT500 316SS', cantidad: 1.0, precioManual: 210000.0 }, { descripcion: 'CASQUETE  2" TRIPALA 316SS', cantidad: 1.0, precioManual: 260000.0 }, { descripcion: 'Mecanizado Propelas CT500', cantidad: 1.0, precioManual: 150000.0 }, { descripcion: 'Doblado casquete CT 2"', cantidad: 1.0, precioManual: 75000.0 }, { descripcion: 'SandBlasting CT500', cantidad: 1.0, precioManual: 50000.0 } ] },
    { id: 83, categoria: 'PROPELAS', codigo: 'P3-GEM', descripcion: 'Propela Tripala 500 mm eje 2" con Manzana Acero 304SS', precio: 669150.0, bom: [ { descripcion: 'Material Propelas CT500 304SS', cantidad: 1.0, precioManual: 150000.0 }, { descripcion: 'Barra de 3" * 0,15 m 304SS', cantidad: 0.15, precioManual: 461000.0 }, { descripcion: 'Maquinado de manzana de 3"', cantidad: 1.0, precioManual: 250000.0 }, { descripcion: 'Mecanizado Propelas CT500', cantidad: 1.0, precioManual: 150000.0 }, { descripcion: 'SandBlasting CT500', cantidad: 1.0, precioManual: 50000.0 } ] },
    { id: 84, categoria: 'PROPELAS', codigo: 'P3-GEMS', descripcion: 'Propela Tripala 500 mm eje 2" con Manzana Acero 316SS', precio: 729150.0, bom: [ { descripcion: 'Material Propelas CT500 316SS', cantidad: 1.0, precioManual: 210000.0 }, { descripcion: 'Barra de 3" * 0,15 m 316SS', cantidad: 0.15, precioManual: 461000.0 }, { descripcion: 'Maquinado de manzana de 3"', cantidad: 1.0, precioManual: 250000.0 }, { descripcion: 'Mecanizado Propelas CT500', cantidad: 1.0, precioManual: 150000.0 }, { descripcion: 'SandBlasting CT500', cantidad: 1.0, precioManual: 50000.0 } ] },
    { id: 85, categoria: 'PROPELAS', codigo: 'P3-GFM', descripcion: 'Propela Tripala 500 mm eje 2 1/2" con Manzana Acero 304SS', precio: 669150.0, bom: [ { descripcion: 'Material Propelas CT500', cantidad: 1.0, precioManual: 150000.0 }, { descripcion: 'Barra de 3" * 0,15 m 304SS', cantidad: 0.15, precioManual: 461000.0 }, { descripcion: 'Maquinado de manzana de 3"', cantidad: 1.0, precioManual: 250000.0 }, { descripcion: 'Mecanizado Propelas CT500', cantidad: 1.0, precioManual: 150000.0 }, { descripcion: 'SandBlasting CT500', cantidad: 1.0, precioManual: 50000.0 } ] },
    { id: 86, categoria: 'PROPELAS', codigo: 'P3-GFMS', descripcion: 'Propela Tripala 500 mm eje 2 1/2" con Manzana Acero 316SS', precio: 729150.0, bom: [ { descripcion: 'Material Propelas CT500 316SS', cantidad: 1.0, precioManual: 210000.0 }, { descripcion: 'Barra de 3" * 0,15 m 316SS', cantidad: 0.15, precioManual: 461000.0 }, { descripcion: 'Maquinado de manzana de 3"', cantidad: 1.0, precioManual: 250000.0 }, { descripcion: 'Mecanizado Propelas CT500', cantidad: 1.0, precioManual: 150000.0 }, { descripcion: 'SandBlasting CT500', cantidad: 1.0, precioManual: 50000.0 } ] },
    { id: 87, categoria: 'PROPELAS', codigo: 'P3-GFC', descripcion: 'Propela Tripala 500 mm eje 2 1/2" con Casquete Acero 304SS', precio: 610000.0, bom: [ { descripcion: 'Material Propelas CT500 304SS', cantidad: 1.0, precioManual: 150000.0 }, { descripcion: 'CASQUETE CT 2 1/2" 304SS', cantidad: 1.0, precioManual: 260000.0 }, { descripcion: 'Mecanizado Propelas CT500', cantidad: 1.0, precioManual: 150000.0 }, { descripcion: 'SandBlasting CT500', cantidad: 1.0, precioManual: 50000.0 } ] },
    { id: 88, categoria: 'PROPELAS', codigo: 'P3-GGC', descripcion: 'Propela Tripala 500 mm eje 3" con Casquete Acero 304SS', precio: 705000.0, bom: [ { descripcion: 'Material Propelas CT500 304SS', cantidad: 1.0, precioManual: 150000.0 }, { descripcion: 'CASQUETE  3" TRIPALA 304SS', cantidad: 1.0, precioManual: 280000.0 }, { descripcion: 'Mecanizado Propelas CT500', cantidad: 1.0, precioManual: 150000.0 }, { descripcion: 'Doblado casquete CT 3"', cantidad: 1.0, precioManual: 75000.0 }, { descripcion: 'SandBlasting C500', cantidad: 1.0, precioManual: 50000.0 } ] },
    { id: 89, categoria: 'PROPELAS', codigo: 'P3-GIC', descripcion: 'Propela Tripala 500 mm eje 4" con Manzana Acero 304SS', precio: 765000.0, bom: [ { descripcion: 'Material Propelas CT500 304SS', cantidad: 1.0, precioManual: 150000.0 }, { descripcion: 'CASQUETE  4" TRIPALA 304SS', cantidad: 1.0, precioManual: 325000.0 }, { descripcion: 'Mecanizado Propelas CT500', cantidad: 1.0, precioManual: 150000.0 }, { descripcion: 'Doblado casquete CT 4"', cantidad: 1.0, precioManual: 90000.0 }, { descripcion: 'SandBlasting C1500', cantidad: 1.0, precioManual: 50000.0 } ] },
    { id: 90, categoria: 'PROPELAS', codigo: 'P3-IBM', descripcion: 'Propela Tripala 600 mm eje 1" con manzana Acero 304SS', precio: 663100.0, bom: [ { descripcion: 'Material Propelas CT600', cantidad: 1.0, precioManual: 180000.0 }, { descripcion: 'Barra de 1 1/2" * 0,15 m 304SS', cantidad: 0.15, precioManual: 154000.0 }, { descripcion: 'Maquinado de manzana de 1 1/2"', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'Mecanizado Propelas CT600', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'SandBlasting CT600', cantidad: 1.0, precioManual: 60000.0 } ] },
    { id: 91, categoria: 'PROPELAS', codigo: 'P3-ICM', descripcion: 'Propela Tripala 600 mm eje 1 1/4" con Manzana Acero 304SS', precio: 663100.0, bom: [ { descripcion: 'Material Propelas CT600', cantidad: 1.0, precioManual: 180000.0 }, { descripcion: 'Barra de 2" * 0,15 m 304SS', cantidad: 0.15, precioManual: 154000.0 }, { descripcion: 'Maquinado de manzana de 2"', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'Mecanizado Propelas CT600', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'SandBlasting CT600', cantidad: 1.0, precioManual: 60000.0 } ] },
    { id: 92, categoria: 'PROPELAS', codigo: 'P3-IDM', descripcion: 'Propela Tripala 600 mm eje 1 1/2" con manzana Acero 304SS', precio: 663100.0, bom: [ { descripcion: 'Material Propelas CT600', cantidad: 1.0, precioManual: 180000.0 }, { descripcion: 'Barra de 2" * 0,15 m 304SS', cantidad: 0.15, precioManual: 154000.0 }, { descripcion: 'Maquinado de manzana de 2"', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'Mecanizado Propelas CT600', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'SandBlasting CT600', cantidad: 1.0, precioManual: 60000.0 } ] },
    { id: 93, categoria: 'PROPELAS', codigo: 'P3-IDMS', descripcion: 'Propela Tripala 600 mm eje 1 1/2" con manzana Acero 316SS', precio: 748000.0, bom: [ { descripcion: 'Material Propelas CT600 316SS', cantidad: 1.0, precioManual: 251999.99999999997 }, { descripcion: 'Barra de 2" * 0,15 m 316SS', cantidad: 0.15, precioManual: 240000.0 }, { descripcion: 'Maquinado de manzana de 2"', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'Mecanizado Propelas CT600', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'SandBlasting CT600', cantidad: 1.0, precioManual: 60000.0 } ] },
    { id: 94, categoria: 'PROPELAS', codigo: 'P3-IEC', descripcion: 'Propela Tripala 600 mm eje 2" con Casquete Acero 304SS', precio: 680000.0, bom: [ { descripcion: 'Material Propelas CT600 304SS', cantidad: 1.0, precioManual: 180000.0 }, { descripcion: 'CASQUETE 2" CT 304SS', cantidad: 1.0, precioManual: 240000.0 }, { descripcion: 'Mecanizado Propelas CT600', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'SandBlasting CT600', cantidad: 1.0, precioManual: 60000.0 } ] },
    { id: 95, categoria: 'PROPELAS', codigo: 'P3-IEM', descripcion: 'Propela Tripala 600 mm eje 2" con Manzana Acero 304SS', precio: 759150.0, bom: [ { descripcion: 'Material Propelas CT600', cantidad: 1.0, precioManual: 180000.0 }, { descripcion: 'Barra de 3" * 0,15 m 304SS', cantidad: 0.15, precioManual: 461000.0 }, { descripcion: 'Maquinado de manzana de 3"', cantidad: 1.0, precioManual: 250000.0 }, { descripcion: 'Mecanizado Propelas CT600', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'SandBlasting CT600', cantidad: 1.0, precioManual: 60000.0 } ] },
    { id: 96, categoria: 'PROPELAS', codigo: 'P3-IFC', descripcion: 'Propela Tripala 600 mm eje 2 1/2" con Casquete Acero 304SS', precio: 700000.0, bom: [ { descripcion: 'Material Propelas CT600 304SS', cantidad: 1.0, precioManual: 180000.0 }, { descripcion: 'CASQUETE 2 1/2" CT 304SS', cantidad: 1.0, precioManual: 260000.0 }, { descripcion: 'Mecanizado Propelas CT600', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'SandBlasting CT600', cantidad: 1.0, precioManual: 60000.0 } ] },
    { id: 97, categoria: 'PROPELAS', codigo: 'P3-IFCS', descripcion: 'Propela Tripala 600 mm eje 2 1/2" con Casquete Acero 316SS', precio: 792000.0, bom: [ { descripcion: 'Material Propelas CT600 316SS', cantidad: 1.0, precioManual: 251999.99999999997 }, { descripcion: 'CASQUETE 2 1/2" CT 316SS', cantidad: 1.0, precioManual: 280000.0 }, { descripcion: 'Mecanizado Propelas CT600', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'SandBlasting CT600', cantidad: 1.0, precioManual: 60000.0 } ] },
    { id: 98, categoria: 'PROPELAS', codigo: 'P3-IFM', descripcion: 'Propela Tripala 600 mm eje 2 1/2" con Manzana Acero 304SS', precio: 759150.0, bom: [ { descripcion: 'Material Propelas CT600 304SS', cantidad: 1.0, precioManual: 180000.0 }, { descripcion: 'Barra de 3" * 0,15 m 304SS', cantidad: 0.15, precioManual: 461000.0 }, { descripcion: 'Maquinado de manzana de 3"', cantidad: 1.0, precioManual: 250000.0 }, { descripcion: 'Mecanizado Propelas CT600', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'SandBlasting CT600', cantidad: 1.0, precioManual: 60000.0 } ] },
    { id: 99, categoria: 'PROPELAS', codigo: 'P3-IGC', descripcion: 'Propela Tripala 600 mm eje 3" con Casquete Acero 304SS', precio: 720000.0, bom: [ { descripcion: 'Material Propelas CT600', cantidad: 1.0, precioManual: 180000.0 }, { descripcion: 'CASQUETE 3" CT 304SS', cantidad: 1.0, precioManual: 280000.0 }, { descripcion: 'Mecanizado Propelas CT600', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'SandBlasting CT600', cantidad: 1.0, precioManual: 60000.0 } ] },
    { id: 100, categoria: 'PROPELAS', codigo: 'P3-IIC', descripcion: 'Propela Tripala 600 mm eje 4" con Casquete Acero 304SS', precio: 765000.0, bom: [ { descripcion: 'Material Propelas CT600 304 SS', cantidad: 1.0, precioManual: 180000.0 }, { descripcion: 'CASQUETE 4" CT 304SS', cantidad: 1.0, precioManual: 325000.0 }, { descripcion: 'Mecanizado Propelas CT600', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'SandBlasting CT600', cantidad: 1.0, precioManual: 60000.0 } ] },
    { id: 101, categoria: 'PROPELAS', codigo: 'P3-JCM', descripcion: 'Propela Tripala 700 mm eje 1 1/4" con Manzana Acero 304SS', precio: 728100.0, bom: [ { descripcion: 'Material Propelas CT700', cantidad: 1.0, precioManual: 205000.0 }, { descripcion: 'Barra de 2" * 0,15 m 304SS', cantidad: 0.15, precioManual: 154000.0 }, { descripcion: 'Maquinado de manzana de 2"', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'Mecanizado Propelas CT700', cantidad: 1.0, precioManual: 230000.0 }, { descripcion: 'SandBlasting CT700', cantidad: 1.0, precioManual: 70000.0 } ] },
    { id: 102, categoria: 'PROPELAS', codigo: 'P3-JCMS', descripcion: 'Propela Tripala 700 mm eje 1 1/4" con Manzana Acero 316SS', precio: 825000.0, bom: [ { descripcion: 'Material Propelas CT700 316SS', cantidad: 1.0, precioManual: 287000.0 }, { descripcion: 'Barra de 2" * 0,15 m 316 SS', cantidad: 0.15, precioManual: 240000.0 }, { descripcion: 'Maquinado de manzana de 2"', cantidad: 1.0, precioManual: 202000.0 }, { descripcion: 'Mecanizado Propelas CT700', cantidad: 1.0, precioManual: 230000.0 }, { descripcion: 'SandBlasting CT700', cantidad: 1.0, precioManual: 70000.0 } ] },
    { id: 103, categoria: 'PROPELAS', codigo: 'P3-JDM', descripcion: 'Propela Tripala 700 mm eje 1 1/2" con Manzana Acero 304SS', precio: 847200.0, bom: [ { descripcion: 'Material Propelas CT700', cantidad: 1.0, precioManual: 205000.0 }, { descripcion: 'Barra de 3" * 0,15 m 304SS', cantidad: 0.2, precioManual: 461000.0 }, { descripcion: 'Maquinado de manzana de 3"', cantidad: 1.0, precioManual: 250000.0 }, { descripcion: 'Mecanizado Propelas CT700', cantidad: 1.0, precioManual: 230000.0 }, { descripcion: 'SandBlasting CT700', cantidad: 1.0, precioManual: 70000.0 } ] },
    { id: 104, categoria: 'PROPELAS', codigo: 'P3-JEC', descripcion: 'Propela Tripala 700 mm eje 2" con Casquete Acero 304SS', precio: 745000.0, bom: [ { descripcion: 'Material Propelas CT700', cantidad: 1.0, precioManual: 205000.0 }, { descripcion: 'CASQUETE 2" TRIPALA 304SS', cantidad: 1.0, precioManual: 240000.0 }, { descripcion: 'Mecanizado Propelas CT700', cantidad: 1.0, precioManual: 230000.0 }, { descripcion: 'SandBlasting CT700', cantidad: 1.0, precioManual: 70000.0 } ] },
    { id: 105, categoria: 'PROPELAS', codigo: 'P3-JECS', descripcion: 'Propela Tripala 700 mm eje 2" con Casquete Acero 316SS', precio: 847000.0, bom: [ { descripcion: 'Material Propelas CT700 316SS', cantidad: 1.0, precioManual: 287000.0 }, { descripcion: 'CASQUETE 2" TRIPALA 316SS', cantidad: 1.0, precioManual: 260000.0 }, { descripcion: 'Mecanizado Propelas CT700', cantidad: 1.0, precioManual: 230000.0 }, { descripcion: 'SandBlasting CT700', cantidad: 1.0, precioManual: 70000.0 } ] },
    { id: 106, categoria: 'PROPELAS', codigo: 'P3-JEM', descripcion: 'Propela Tripala 700 mm eje 2" con Manzana Acero 304SS', precio: 847200.0, bom: [ { descripcion: 'Material Propelas CT700', cantidad: 1.0, precioManual: 205000.0 }, { descripcion: 'Barra de 3" * 0,15 m 304SS', cantidad: 0.2, precioManual: 461000.0 }, { descripcion: 'Maquinado de manzana de 3"', cantidad: 1.0, precioManual: 250000.0 }, { descripcion: 'Mecanizado Propelas CT700', cantidad: 1.0, precioManual: 230000.0 }, { descripcion: 'SandBlasting CT700', cantidad: 1.0, precioManual: 70000.0 } ] },
    { id: 107, categoria: 'PROPELAS', codigo: 'P3-JFC', descripcion: 'Propela Tripala 700 mm eje 2 1/2" con Casquete Acero 304SS', precio: 765000.0, bom: [ { descripcion: 'Material Propelas CT700 304SS', cantidad: 1.0, precioManual: 205000.0 }, { descripcion: 'CASQUETE 2 1/2" TRIPALA 304SS', cantidad: 1.0, precioManual: 260000.0 }, { descripcion: 'Mecanizado Propelas CT700', cantidad: 1.0, precioManual: 230000.0 }, { descripcion: 'SandBlasting CT700', cantidad: 1.0, precioManual: 70000.0 } ] },
    { id: 108, categoria: 'PROPELAS', codigo: 'P3-JFCS', descripcion: 'Propela Tripala 700 mm eje 2 1/2" con Casquete Acero 316SS', precio: 867000.0, bom: [ { descripcion: 'Material Propelas CT700 316SS', cantidad: 1.0, precioManual: 287000.0 }, { descripcion: 'CASQUETE 2 1/2" TRIPALA 316SS', cantidad: 1.0, precioManual: 280000.0 }, { descripcion: 'Mecanizado Propelas CT700', cantidad: 1.0, precioManual: 230000.0 }, { descripcion: 'SandBlasting CT700', cantidad: 1.0, precioManual: 70000.0 } ] },
    { id: 109, categoria: 'PROPELAS', codigo: 'P3-JGC', descripcion: 'Propela Tripala 700 mm eje 3" con Casquete Acero 304SS', precio: 785000.0, bom: [ { descripcion: 'Material Propelas CT700 304SS', cantidad: 1.0, precioManual: 205000.0 }, { descripcion: 'CASQUETE 3" TRIPALA 304SS', cantidad: 1.0, precioManual: 280000.0 }, { descripcion: 'Mecanizado Propelas CT700', cantidad: 1.0, precioManual: 230000.0 }, { descripcion: 'SandBlasting CT700', cantidad: 1.0, precioManual: 70000.0 } ] },
    { id: 110, categoria: 'PROPELAS', codigo: 'P3-JGCS', descripcion: 'Propela Tripala 700 mm eje 3" con Casquete Acero 316SS', precio: 897000.0, bom: [ { descripcion: 'Material Propelas CT700 316SS', cantidad: 1.0, precioManual: 287000.0 }, { descripcion: 'CASQUETE 3" TRIPALA 316SS', cantidad: 1.0, precioManual: 310000.0 }, { descripcion: 'Mecanizado Propelas CT700', cantidad: 1.0, precioManual: 230000.0 }, { descripcion: 'SandBlasting CT700', cantidad: 1.0, precioManual: 70000.0 } ] },
    { id: 111, categoria: 'PROPELAS', codigo: 'P3-JIC', descripcion: 'Propela Tripala 700 mm eje 4" con Casquete Acero 304SS', precio: 830000.0, bom: [ { descripcion: 'Material Propelas CT700', cantidad: 1.0, precioManual: 205000.0 }, { descripcion: 'DOBLADO CASQUETE 4" CT', cantidad: 1, precioManual: 90000.0 }, { descripcion: 'CASQUETE 4" TRIPALA 304SS', cantidad: 1.0, precioManual: 325000.0 }, { descripcion: 'Mecanizado Propelas CT700', cantidad: 1.0, precioManual: 230000.0 }, { descripcion: 'SandBlasting CT700', cantidad: 1.0, precioManual: 70000.0 } ] },
    { id: 112, categoria: 'PROPELAS', codigo: 'P3-JICS', descripcion: 'Propela Tripala 700 mm eje 4" con Casquete Acero 316SS', precio: 1027000.0, bom: [ { descripcion: 'Material Propelas CT700 316SS', cantidad: 1.0, precioManual: 287000.0 }, { descripcion: 'DOBLADO CASQUETE 4" CT 316SS', cantidad: 1.0, precioManual: 90000.0 }, { descripcion: 'CASQUETE 4" TRIPALA 316SS', cantidad: 1.0, precioManual: 350000.0 }, { descripcion: 'Mecanizado Propelas CT700', cantidad: 1.0, precioManual: 230000.0 }, { descripcion: 'SandBlasting CT700', cantidad: 1.0, precioManual: 70000.0 } ] },
    { id: 113, categoria: 'PROPELAS', codigo: 'P3-KCM', descripcion: 'Propela Tripela 800 mm eje 1 1/4" con Manzana Acero 304SS', precio: 783100.0, bom: [ { descripcion: 'Material Propelas CT800 304SS', cantidad: 1.0, precioManual: 230000.0 }, { descripcion: 'Barra de 2" * 0,15 m 304SS', cantidad: 0.15, precioManual: 154000.0 }, { descripcion: 'Maquinado de manzana de 2"', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'Mecanizado Propelas CT800', cantidad: 1.0, precioManual: 250000.0 }, { descripcion: 'SandBlasting CT800', cantidad: 1.0, precioManual: 80000.0 } ] },
    { id: 114, categoria: 'PROPELAS', codigo: 'P3-KDC', descripcion: 'Propela Tripala 800 mm eje 1 1/2" con Casquete Acero 304SS', precio: 790000.0, bom: [ { descripcion: 'Material Propelas CT800', cantidad: 1.0, precioManual: 230000.0 }, { descripcion: 'CASQUETE 1 1/2 " TRIPALA 304SS', cantidad: 1.0, precioManual: 230000.0 }, { descripcion: 'Mecanizado Propelas CT800', cantidad: 1.0, precioManual: 250000.0 }, { descripcion: 'SandBlasting CT800', cantidad: 1.0, precioManual: 80000.0 } ] },
    { id: 115, categoria: 'PROPELAS', codigo: 'P3-KDM', descripcion: 'Propela Tripala 800 mm eje 1 1/2" con Manzana Acero 304SS', precio: 783100.0, bom: [ { descripcion: 'Material Propelas CT800 304SS', cantidad: 1.0, precioManual: 230000.0 }, { descripcion: 'Barra de 2" * 0,15 m 304SS', cantidad: 0.15, precioManual: 154000.0 }, { descripcion: 'Maquinado de manzana de 2"', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'Mecanizado Propelas CT800', cantidad: 1.0, precioManual: 250000.0 }, { descripcion: 'SandBlasting CT800', cantidad: 1.0, precioManual: 80000.0 } ] },
    { id: 116, categoria: 'PROPELAS', codigo: 'P3-KEC', descripcion: 'Propela Tripala 800 mm eje 2" con Casquete Acero 304SS', precio: 800000.0, bom: [ { descripcion: 'Material Propelas CT800 304SS', cantidad: 1.0, precioManual: 230000.0 }, { descripcion: 'CASQUETE  2" CT 304SS', cantidad: 1.0, precioManual: 240000.0 }, { descripcion: 'Mecanizado Propelas CT800', cantidad: 1.0, precioManual: 250000.0 }, { descripcion: 'SandBlasting CT800', cantidad: 1.0, precioManual: 80000.0 } ] },
    { id: 117, categoria: 'PROPELAS', codigo: 'P3-KEM', descripcion: 'Propela Tripala 800 mm eje 2" con Manzana Acero 304SS', precio: 879150.0, bom: [ { descripcion: 'Material Propelas CT800 304SS', cantidad: 1.0, precioManual: 230000.0 }, { descripcion: 'Barra de 3" * 0,15 m 304SS', cantidad: 0.15, precioManual: 461000.0 }, { descripcion: 'Maquinado de manzana de 3"', cantidad: 1.0, precioManual: 250000.0 }, { descripcion: 'Mecanizado Propelas CT800', cantidad: 1.0, precioManual: 250000.0 }, { descripcion: 'SandBlasting CT800', cantidad: 1.0, precioManual: 80000.0 } ] },
    { id: 118, categoria: 'PROPELAS', codigo: 'P3-KFC', descripcion: 'Propela Tripala 800 mm eje 2 1/2" con Casquete Acero 304SS', precio: 820000.0, bom: [ { descripcion: 'Material Propelas CT800 304SS', cantidad: 1.0, precioManual: 230000.0 }, { descripcion: 'CASQUETE 2 1/2 " TRIPALA 304SS', cantidad: 1.0, precioManual: 260000.0 }, { descripcion: 'Mecanizado Propelas CT800', cantidad: 1.0, precioManual: 250000.0 }, { descripcion: 'SandBlasting CT800', cantidad: 1.0, precioManual: 80000.0 } ] },
    { id: 119, categoria: 'PROPELAS', codigo: 'P3-KFCS', descripcion: 'Propela Tripala 800 mm eje 2 1/2" con Casquete Acero 316SS', precio: 932000.0, bom: [ { descripcion: 'Material Propelas CT800 316SS', cantidad: 1.0, precioManual: 322000.0 }, { descripcion: 'CASQUETE 2 1/2 " TRIPALA 316SS', cantidad: 1.0, precioManual: 280000.0 }, { descripcion: 'Mecanizado Propelas CT800', cantidad: 1.0, precioManual: 250000.0 }, { descripcion: 'SandBlasting CT800', cantidad: 1.0, precioManual: 80000.0 } ] },
    { id: 120, categoria: 'PROPELAS', codigo: 'P3-KGC', descripcion: 'Propela Tripala 800 mm eje 3" con Casquete Acero 304SS', precio: 920000.0, bom: [ { descripcion: 'Material Propelas CT800 304SS', cantidad: 1.0, precioManual: 230000.0 }, { descripcion: 'CASQUETE 3 " TRIPALA 304SS', cantidad: 1.0, precioManual: 280000.0 }, { descripcion: 'Mecanizado Propelas CT800', cantidad: 1.0, precioManual: 250000.0 }, { descripcion: 'SandBlasting CT800', cantidad: 1.0, precioManual: 80000.0 }, { descripcion: 'Maquinado Casquete pequeño', cantidad: 1.0, precioManual: 80000.0 } ] },
    { id: 121, categoria: 'PROPELAS', codigo: 'P3-KGCS', descripcion: 'Propela Tripala 800 mm eje 3" con Casquete Acero 316SS', precio: 962000.0, bom: [ { descripcion: 'Material Propelas CT800 316SS', cantidad: 1.0, precioManual: 322000.0 }, { descripcion: 'CASQUETE 3 " TRIPALA 316SS', cantidad: 1.0, precioManual: 310000.0 }, { descripcion: 'Mecanizado Propelas CT800', cantidad: 1.0, precioManual: 250000.0 }, { descripcion: 'SandBlasting CT800', cantidad: 1.0, precioManual: 80000.0 }, { descripcion: 'Maquinado Casquete pequeño', cantidad: 1, precioManual: 80000.0 } ] },
    { id: 122, categoria: 'PROPELAS', codigo: 'P3-KIC', descripcion: 'Propela Tripala 800 mn eje 4" con Casquete Acero 304SS', precio: 977000.0, bom: [ { descripcion: 'Material Propelas CT800 304SS', cantidad: 1.0, precioManual: 322000.0 }, { descripcion: 'CASQUETE 4 " TRIPALA 304SS', cantidad: 1.0, precioManual: 325000.0 }, { descripcion: 'Mecanizado Propelas CT800', cantidad: 1.0, precioManual: 250000.0 }, { descripcion: 'SandBlasting CT800', cantidad: 1.0, precioManual: 80000.0 } ] },
    { id: 123, categoria: 'PROPELAS', codigo: 'P3-KJC', descripcion: 'Propela Tripala 800 mm eje 6" con Casquete Acero 304SS', precio: 1360000.0, bom: [ { descripcion: 'Material Propelas CT800 304SS', cantidad: 1.0, precioManual: 230000.0 }, { descripcion: 'CASQUETE 6 " TRIPALA 304SS', cantidad: 1.0, precioManual: 550000.0 }, { descripcion: 'DOBLADO CASQUETE 6"', cantidad: 1.0, precioManual: 170000.0 }, { descripcion: 'Mecanizado Propelas CT800', cantidad: 1.0, precioManual: 250000.0 }, { descripcion: 'SandBlasting CT800', cantidad: 1.0, precioManual: 80000.0 }, { descripcion: 'Maquinado Casquete pequeño', cantidad: 1.0, precioManual: 80000.0 } ] },
    { id: 124, categoria: 'PROPELAS', codigo: 'P3-KJCS', descripcion: 'Propela Tripala 800 mm eje 6" con Casquete Acero 316SS', precio: 1502000.0, bom: [ { descripcion: 'Material Propelas CT800 316SS', cantidad: 1.0, precioManual: 322000.0 }, { descripcion: 'CASQUETE 6 " TRIPALA 316SS', cantidad: 1.0, precioManual: 600000.0 }, { descripcion: 'DOBLADO CASQUETE 6"', cantidad: 1.0, precioManual: 170000.0 }, { descripcion: 'Mecanizado Propelas CT800', cantidad: 1.0, precioManual: 250000.0 }, { descripcion: 'SandBlasting CT800', cantidad: 1.0, precioManual: 80000.0 }, { descripcion: 'Maquinado Casquete pequeño', cantidad: 1.0, precioManual: 80000.0 } ] },
    { id: 125, categoria: 'PROPELAS', codigo: 'P3-LDC', descripcion: 'Propela Tripala 1000 mm eje 1 1/2" con Casquete Acero 304SS', precio: 1210000.0, bom: [ { descripcion: 'Material Propelas CT1000 304SS', cantidad: 1.0, precioManual: 350000.0 }, { descripcion: 'CASQUETE  1 1/2" TRIPALA 304SS', cantidad: 1.0, precioManual: 230000.0 }, { descripcion: 'Mecanizado Propelas CT1000', cantidad: 1.0, precioManual: 530000.0 }, { descripcion: 'SandBlasting CT1000', cantidad: 1.0, precioManual: 100000.0 } ] },
    { id: 126, categoria: 'PROPELAS', codigo: 'P3-LEC', descripcion: 'Propela Tripala 1000 mm eje 2" con Casquete Acero 304SS', precio: 1220000.0, bom: [ { descripcion: 'Material Propelas CT1000', cantidad: 1.0, precioManual: 350000.0 }, { descripcion: 'CASQUETE  2" TRIPALA 304SS', cantidad: 1.0, precioManual: 240000.0 }, { descripcion: 'Mecanizado Propelas CT1000', cantidad: 1.0, precioManual: 530000.0 }, { descripcion: 'SandBlasting CT1000', cantidad: 1.0, precioManual: 100000.0 } ] },
    { id: 127, categoria: 'PROPELAS', codigo: 'P3-LEM', descripcion: 'Propela Tripala 1000 mm eje 2" con Manzana Acero 304SS', precio: 1299150.0, bom: [ { descripcion: 'Material Propelas CT1000 304SS', cantidad: 1.0, precioManual: 350000.0 }, { descripcion: 'Barra de 3" * 0,15 m 304SS', cantidad: 0.15, precioManual: 461000.0 }, { descripcion: 'Maquinado de manzana de 3"', cantidad: 1.0, precioManual: 250000.0 }, { descripcion: 'Mecanizado Propelas CT1000', cantidad: 1.0, precioManual: 530000.0 }, { descripcion: 'SandBlasting CT1000', cantidad: 1.0, precioManual: 100000.0 } ] },
    { id: 128, categoria: 'PROPELAS', codigo: 'P3-LEMS', descripcion: 'Propela Tripala 1000 mm eje 2" con Manzana Acero 316SS', precio: 1404150.0, bom: [ { descripcion: 'Material Propelas CT1000 3164SS', cantidad: 1.0, precioManual: 455000.0 }, { descripcion: 'Barra de 3" * 0,15 m 316SS', cantidad: 0.15, precioManual: 461000.0 }, { descripcion: 'Maquinado de manzana de 3"', cantidad: 1.0, precioManual: 250000.0 }, { descripcion: 'Mecanizado Propelas CT1000', cantidad: 1.0, precioManual: 530000.0 }, { descripcion: 'SandBlasting CT1000', cantidad: 1.0, precioManual: 100000.0 } ] },
    { id: 129, categoria: 'PROPELAS', codigo: 'P3-LFC', descripcion: 'Propela Tripala 1000 mm eje 2 1/2" con Casquete Acero 304SS', precio: 1420000.0, bom: [ { descripcion: 'Material Propelas CT1000', cantidad: 1.0, precioManual: 350000.0 }, { descripcion: 'CASQUETE  2 1/2" TRIPALA 304SS', cantidad: 1.0, precioManual: 260000.0 }, { descripcion: 'Mecanizado Propelas CT1000', cantidad: 1.0, precioManual: 530000.0 }, { descripcion: 'Doblado Propelas CT1000', cantidad: 1.0, precioManual: 180000.0 }, { descripcion: 'SandBlasting CT1000', cantidad: 1.0, precioManual: 100000.0 } ] },
    { id: 130, categoria: 'PROPELAS', codigo: 'P3-LFCS', descripcion: 'Propela Tripala 1000 mm eje 2 1/2" con Casquete Acero 316SS', precio: 1545000.0, bom: [ { descripcion: 'Material Propelas CT1000 316SS', cantidad: 1.0, precioManual: 455000.0 }, { descripcion: 'CASQUETE  2 1/2" TRIPALA 316SS', cantidad: 1.0, precioManual: 280000.0 }, { descripcion: 'Mecanizado Propelas CT1000', cantidad: 1.0, precioManual: 530000.0 }, { descripcion: 'Doblado Propelas CT1000', cantidad: 1.0, precioManual: 180000.0 }, { descripcion: 'SandBlasting CT1000', cantidad: 1.0, precioManual: 100000.0 } ] },
    { id: 131, categoria: 'PROPELAS', codigo: 'P3-LGC', descripcion: 'Propela Tripala 1000 mm eje 3" con Casquete Acero 304SS', precio: 1440000.0, bom: [ { descripcion: 'Material Propelas CT1000 304SS', cantidad: 1.0, precioManual: 350000.0 }, { descripcion: 'CASQUETE  3" TRIPALA 304SS', cantidad: 1.0, precioManual: 280000.0 }, { descripcion: 'Mecanizado Propelas CT1000', cantidad: 1.0, precioManual: 530000.0 }, { descripcion: 'Doblado Propelas CT1000', cantidad: 1.0, precioManual: 180000.0 }, { descripcion: 'SandBlasting CT1000', cantidad: 1.0, precioManual: 100000.0 } ] },
    { id: 132, categoria: 'PROPELAS', codigo: 'P3-LGCS', descripcion: 'Propela Tripala 1000 mm eje 3" con Casquete Acero 316SS', precio: 1575000.0, bom: [ { descripcion: 'Material Propelas CT1000 316SS', cantidad: 1.0, precioManual: 455000.0 }, { descripcion: 'CASQUETE  3" TRIPALA 316SS', cantidad: 1.0, precioManual: 310000.0 }, { descripcion: 'Mecanizado Propelas CT1000', cantidad: 1.0, precioManual: 530000.0 }, { descripcion: 'Doblado Propelas CT1000', cantidad: 1.0, precioManual: 180000.0 }, { descripcion: 'SandBlasting CT1000', cantidad: 1.0, precioManual: 100000.0 } ] },
    { id: 133, categoria: 'PROPELAS', codigo: 'P3-LIC', descripcion: 'Propela Tripala 1000 mm eje 4" con Casquete Acero 304SS', precio: 1305000.0, bom: [ { descripcion: 'Material Propelas CT1000 304SS', cantidad: 1.0, precioManual: 350000.0 }, { descripcion: 'CASQUETE  4" TRIPALA 304SS', cantidad: 1.0, precioManual: 325000.0 }, { descripcion: 'Mecanizado Propelas CT1000', cantidad: 1.0, precioManual: 530000.0 } ] },
    { id: 134, categoria: 'PROPELAS', codigo: 'P3-LICS', descripcion: 'Propela Tripala 1000 mm eje 4" con Casquete Acero 316SS', precio: 1601000.0, bom: [ { descripcion: 'Material Propelas CT1000 316SS', cantidad: 1.0, precioManual: 455000.0 }, { descripcion: 'CASQUETE  4" TRIPALA 316SS', cantidad: 1.0, precioManual: 336000.0 }, { descripcion: 'Mecanizado Propelas CT1000', cantidad: 1.0, precioManual: 530000.0 }, { descripcion: 'Doblado Propelas CT1000', cantidad: 1.0, precioManual: 180000.0 }, { descripcion: 'SandBlasting CT1000', cantidad: 1.0, precioManual: 100000.0 } ] },
    { id: 135, categoria: 'PROPELAS', codigo: 'P3-LJC', descripcion: 'Propela Tripala 1000 mm eje 6" con Casquete Acero 304SS', precio: 1530000.0, bom: [ { descripcion: 'Material Propelas CT1000 304SS', cantidad: 1.0, precioManual: 350000.0 }, { descripcion: 'CASQUETE  6" TRIPALA 304SS', cantidad: 1.0, precioManual: 550000.0 }, { descripcion: 'Mecanizado Propelas CT1000', cantidad: 1.0, precioManual: 530000.0 }, { descripcion: 'Doblado Propelas CT1000', cantidad: 1.0, precioManual: 0.0 }, { descripcion: 'SandBlasting CT1000', cantidad: 1.0, precioManual: 100000.0 } ] },
    { id: 136, categoria: 'PROPELAS', codigo: 'P3-LJCS', descripcion: 'Propela Tripala 1000 mm eje 6" con Casquete Acero 316SS', precio: 1865000.0, bom: [ { descripcion: 'Material Propelas CT1000 316SS', cantidad: 1.0, precioManual: 455000.0 }, { descripcion: 'CASQUETE  6" TRIPALA 316SS', cantidad: 1.0, precioManual: 600000.0 }, { descripcion: 'Mecanizado Propelas CT1000', cantidad: 1.0, precioManual: 530000.0 }, { descripcion: 'Doblado Propelas CT1000', cantidad: 1.0, precioManual: 180000.0 }, { descripcion: 'SandBlasting CT1000', cantidad: 1.0, precioManual: 100000.0 } ] },
    { id: 137, categoria: 'PROPELAS', codigo: 'P3-MEC', descripcion: 'Propela Tripala 1200 mm eje 2 " con Casquete Acero 304SS', precio: 2070000.0, bom: [ { descripcion: 'Material Propelas CT1200 304SS', cantidad: 1.0, precioManual: 850000.0 }, { descripcion: 'CASQUETE  2" TRIPALA 304SS', cantidad: 1.0, precioManual: 240000.0 }, { descripcion: 'Mecanizado Propelas CT1200', cantidad: 1.0, precioManual: 600000.0 }, { descripcion: 'Doblado Propelas CT1200', cantidad: 1.0, precioManual: 260000.0 }, { descripcion: 'SandBlasting CT1200', cantidad: 1.0, precioManual: 120000.0 } ] },
    { id: 138, categoria: 'PROPELAS', codigo: 'P3-MEM', descripcion: 'Propela Tripala 1200 mm eje 2" con Manzana Acero 304SS', precio: 1889150.0, bom: [ { descripcion: 'Material Propelas CT1200 304SS', cantidad: 1.0, precioManual: 850000.0 }, { descripcion: 'Barra de 3" * 0,15 m 304SS', cantidad: 0.15, precioManual: 461000.0 }, { descripcion: 'Maquinado de manzana de 3"', cantidad: 1.0, precioManual: 250000.0 }, { descripcion: 'Mecanizado Propelas CT1200', cantidad: 1.0, precioManual: 600000.0 }, { descripcion: 'SandBlasting CT1200', cantidad: 1.0, precioManual: 120000.0 } ] },
    { id: 139, categoria: 'PROPELAS', codigo: 'P3-MFC', descripcion: 'Propela Tripala 1200 mm eje 2 1/2" con Manzana Acero 304SS', precio: 2090000.0, bom: [ { descripcion: 'Material Propelas CT1200 304SS', cantidad: 1.0, precioManual: 850000.0 }, { descripcion: 'CASQUETE  2 1/2" TRIPALA 304SS', cantidad: 1.0, precioManual: 260000.0 }, { descripcion: 'Mecanizado Propelas CT1200', cantidad: 1.0, precioManual: 600000.0 }, { descripcion: 'Doblado Propelas CT1200', cantidad: 1.0, precioManual: 260000.0 }, { descripcion: 'SandBlasting CT1200', cantidad: 1.0, precioManual: 120000.0 } ] },
    { id: 140, categoria: 'PROPELAS', codigo: 'P3-MGC', descripcion: 'Propela Tripala 1200 mm eje 3 " con Casquete Acero 304SS', precio: 2110000.0, bom: [ { descripcion: 'Material Propelas CT1200 304SS', cantidad: 1.0, precioManual: 850000.0 }, { descripcion: 'CASQUETE  3" TRIPALA 304SS', cantidad: 1.0, precioManual: 280000.0 }, { descripcion: 'Mecanizado Propelas CT1200', cantidad: 1.0, precioManual: 600000.0 }, { descripcion: 'Doblado Propelas CT1200', cantidad: 1.0, precioManual: 260000.0 }, { descripcion: 'SandBlasting CT1200', cantidad: 1.0, precioManual: 120000.0 } ] },
    { id: 141, categoria: 'PROPELAS', codigo: 'P3-MGCS', descripcion: 'Propela Tripala 1200 mm eje 3" con Casquete Acero 316SS', precio: 2395000.0, bom: [ { descripcion: 'Material Propelas CT1200 316SS', cantidad: 1.0, precioManual: 1105000.0 }, { descripcion: 'CASQUETE  3" TRIPALA 316SS', cantidad: 1.0, precioManual: 310000.0 }, { descripcion: 'Mecanizado Propelas CT1200', cantidad: 1.0, precioManual: 600000.0 }, { descripcion: 'Doblado Propelas CT1200', cantidad: 1.0, precioManual: 260000.0 }, { descripcion: 'SandBlasting CT1200', cantidad: 1.0, precioManual: 120000.0 } ] },
    { id: 142, categoria: 'PROPELAS', codigo: 'P3-MIC', descripcion: 'Propela Tripala 1200 mm eje 4 " con Casquete Acero 304SS', precio: 2155000.0, bom: [ { descripcion: 'Material Propelas CT1200 304SS', cantidad: 1.0, precioManual: 850000.0 }, { descripcion: 'CASQUETE  4" TRIPALA 304SS', cantidad: 1.0, precioManual: 325000.0 }, { descripcion: 'Mecanizado Propelas CT1200', cantidad: 1.0, precioManual: 600000.0 }, { descripcion: 'Doblado Propelas CT1200', cantidad: 1.0, precioManual: 260000.0 }, { descripcion: 'SandBlasting CT1200', cantidad: 1.0, precioManual: 120000.0 } ] },
    { id: 143, categoria: 'PROPELAS', codigo: 'P3-MICS', descripcion: 'Propela Tripala 1200 mm eje 4 " con Casquete Acero 316SS', precio: 2775000.0, bom: [ { descripcion: 'Material Propelas CT1200 316SS', cantidad: 1.0, precioManual: 1105000.0 }, { descripcion: 'CASQUETE  4" TRIPALA 316SS', cantidad: 1.0, precioManual: 350000.0 }, { descripcion: 'Mecanizado Propelas CT1200', cantidad: 1.0, precioManual: 600000.0 }, { descripcion: 'Doblado Propelas CT1200', cantidad: 1.0, precioManual: 600000.0 }, { descripcion: 'SandBlasting CT1200', cantidad: 1.0, precioManual: 120000.0 } ] },
    { id: 144, categoria: 'PROPELAS', codigo: 'P3-MJC', descripcion: 'Propela Tripala 1200 mm eje 6" con Casquete Acero 304SS', precio: 2380000.0, bom: [ { descripcion: 'Material Propelas CT1200 304SS', cantidad: 1.0, precioManual: 850000.0 }, { descripcion: 'CASQUETE  6" TRIPALA 304SS', cantidad: 1.0, precioManual: 550000.0 }, { descripcion: 'Mecanizado Propelas CT1200', cantidad: 1.0, precioManual: 600000.0 }, { descripcion: 'Doblado Propelas CT1200', cantidad: 1.0, precioManual: 260000.0 }, { descripcion: 'SandBlasting CT1200', cantidad: 1.0, precioManual: 120000.0 } ] },
    { id: 145, categoria: 'PROPELAS', codigo: 'P3-MJCS', descripcion: 'Propela Tripala 1200 mm eje 6" con Casquete Acero 316SS', precio: 2685000.0, bom: [ { descripcion: 'Material Propelas CT1200 316SS', cantidad: 1.0, precioManual: 1105000.0 }, { descripcion: 'CASQUETE  6" TRIPALA 316SS', cantidad: 1.0, precioManual: 600000.0 }, { descripcion: 'Mecanizado Propelas CT1200', cantidad: 1.0, precioManual: 600000.0 }, { descripcion: 'Doblado Propelas CT1200', cantidad: 1.0, precioManual: 260000.0 }, { descripcion: 'SandBlasting CT1200', cantidad: 1.0, precioManual: 120000.0 } ] },
    { id: 146, categoria: 'PROPELAS', codigo: 'P3-MKC', descripcion: 'Propela Tripala 1200 mm eje 8" con Casquete Acero 304SS', precio: 2480000.0, bom: [ { descripcion: 'Material Propelas CT1200 304SS', cantidad: 1.0, precioManual: 850000.0 }, { descripcion: 'CASQUETE  8" TRIPALA 304SS', cantidad: 1.0, precioManual: 650000.0 }, { descripcion: 'Mecanizado Propelas CT1200', cantidad: 1.0, precioManual: 600000.0 }, { descripcion: 'Doblado Propelas CT1200', cantidad: 1.0, precioManual: 260000.0 }, { descripcion: 'SandBlasting CT1200', cantidad: 1.0, precioManual: 120000.0 } ] },
    { id: 147, categoria: 'PROPELAS', codigo: 'P3-MMC', descripcion: 'Propela Tripala 1200 mm eje 5" con Casquete Acero 304SS', precio: 2260000.0, bom: [ { descripcion: 'Material Propelas CT1200 304SS', cantidad: 1.0, precioManual: 850000.0 }, { descripcion: 'CASQUETE  5" TRIPALA 304SS', cantidad: 1.0, precioManual: 430000.0 }, { descripcion: 'Mecanizado Propelas CT1200', cantidad: 1.0, precioManual: 600000.0 }, { descripcion: 'Doblado Propelas CT1200', cantidad: 1.0, precioManual: 260000.0 }, { descripcion: 'SandBlasting CT1200', cantidad: 1.0, precioManual: 120000.0 } ] },
    { id: 148, categoria: 'PROPELAS', codigo: 'P3-NEC', descripcion: 'Propela Tripala 1500 mm eje 2" con Casquete Acero 304SS', precio: 2440000.0, bom: [ { descripcion: 'Material Propelas CT1500 304SS', cantidad: 1.0, precioManual: 1100000.0 }, { descripcion: 'CASQUETE  2" TRIPALA 304SS', cantidad: 1.0, precioManual: 240000.0 }, { descripcion: 'Mecanizado Propelas CT1500', cantidad: 1.0, precioManual: 620000.0 }, { descripcion: 'Doblado Propelas CT1500', cantidad: 1.0, precioManual: 330000.0 }, { descripcion: 'SandBlasting CT1500', cantidad: 1.0, precioManual: 150000.0 } ] },
    { id: 149, categoria: 'PROPELAS', codigo: 'P3-NFC', descripcion: 'Propela Tripala 1500 mm eje 2 1/2" con Casquete Acero 304SS', precio: 2460000.0, bom: [ { descripcion: 'Material Propelas CT1500 304SS', cantidad: 1.0, precioManual: 1100000.0 }, { descripcion: 'CASQUETE  2 1/2" TRIPALA 304SS', cantidad: 1.0, precioManual: 260000.0 }, { descripcion: 'Mecanizado Propelas CT1500', cantidad: 1.0, precioManual: 620000.0 }, { descripcion: 'Doblado Propelas CT1500', cantidad: 1.0, precioManual: 330000.0 }, { descripcion: 'SandBlasting CT1500', cantidad: 1.0, precioManual: 150000.0 } ] },
    { id: 150, categoria: 'PROPELAS', codigo: 'P3-NGCS', descripcion: 'Propela Tripala 1500 mm eje 3" con Casquete Acero 316SS', precio: 2806000.0, bom: [ { descripcion: 'Material Propelas CT1500 316SS', cantidad: 1.0, precioManual: 1430000.0 }, { descripcion: 'CASQUETE  3" TRIPALA 316SS', cantidad: 1.0, precioManual: 276000.0 }, { descripcion: 'Mecanizado Propelas CT1500', cantidad: 1.0, precioManual: 620000.0 }, { descripcion: 'Doblado Propelas CT1500', cantidad: 1.0, precioManual: 330000.0 }, { descripcion: 'SandBlasting CT1500', cantidad: 1.0, precioManual: 150000.0 } ] },
    { id: 151, categoria: 'PROPELAS', codigo: 'P3-NGC', descripcion: 'Propela Tripala 1500 mm eje 3" con Casquete Acero 304SS', precio: 2480000.0, bom: [ { descripcion: 'Material Propelas CT1500 304SS', cantidad: 1.0, precioManual: 1100000.0 }, { descripcion: 'CASQUETE  3" TRIPALA 304SS', cantidad: 1.0, precioManual: 280000.0 }, { descripcion: 'Mecanizado Propelas CT1500', cantidad: 1.0, precioManual: 620000.0 }, { descripcion: 'Doblado Propelas CT1500', cantidad: 1.0, precioManual: 330000.0 }, { descripcion: 'SandBlasting CT1500', cantidad: 1.0, precioManual: 150000.0 } ] },
    { id: 152, categoria: 'PROPELAS', codigo: 'P3-NIC', descripcion: 'Propela Tripala 1500 mm eje 4" con Casquete Acero 304SS', precio: 2615000.0, bom: [ { descripcion: 'Material Propelas CT1500 304SS', cantidad: 1.0, precioManual: 1100000.0 }, { descripcion: 'CASQUETE  4" TRIPALA 304SS', cantidad: 1.0, precioManual: 325000.0 }, { descripcion: 'Mecanizado Propelas CT1500', cantidad: 1.0, precioManual: 620000.0 }, { descripcion: 'Doblado casquete CT 4"', cantidad: 1.0, precioManual: 90000.0 }, { descripcion: 'Doblado Propelas CT1500', cantidad: 1.0, precioManual: 330000.0 }, { descripcion: 'SandBlasting CT1500', cantidad: 1.0, precioManual: 150000.0 } ] },
    { id: 153, categoria: 'PROPELAS', codigo: 'P3-NICS', descripcion: 'Propela Tripala 1500 mm eje 4" con Casquete Acero 316SS', precio: 2970000.0, bom: [ { descripcion: 'Material Propelas CT1500 316SS', cantidad: 1.0, precioManual: 1430000.0 }, { descripcion: 'CASQUETE  4" TRIPALA 316SS', cantidad: 1.0, precioManual: 350000.0 }, { descripcion: 'Mecanizado Propelas CT1500', cantidad: 1.0, precioManual: 620000.0 }, { descripcion: 'Doblado casquete CT 4"', cantidad: 1.0, precioManual: 90000.0 }, { descripcion: 'Doblado Propelas CT1500', cantidad: 1.0, precioManual: 330000.0 }, { descripcion: 'SandBlasting CT1500', cantidad: 1.0, precioManual: 150000.0 } ] },
    { id: 154, categoria: 'PROPELAS', codigo: 'P3-NJC', descripcion: 'Propela Tripala 1500 mm eje 6" con Casquete Acero 304SS', precio: 2920000.0, bom: [ { descripcion: 'Material Propelas CT1500 304SS', cantidad: 1.0, precioManual: 1100000.0 }, { descripcion: 'CASQUETE  6" TRIPALA 304SS', cantidad: 1.0, precioManual: 550000.0 }, { descripcion: 'Mecanizado Propelas CT1500', cantidad: 1.0, precioManual: 620000.0 }, { descripcion: 'Doblado casquete CT 6"', cantidad: 1.0, precioManual: 170000.0 }, { descripcion: 'Doblado Propelas CT1500', cantidad: 1.0, precioManual: 330000.0 }, { descripcion: 'SandBlasting CT1500', cantidad: 1.0, precioManual: 150000.0 } ] },
    { id: 155, categoria: 'PROPELAS', codigo: 'P3-NJCS', descripcion: 'Propela Tripala 1500 mm eje 6" con Casquete Acero 316SS', precio: 3300000.0, bom: [ { descripcion: 'Material Propelas CT1500 316SS', cantidad: 1.0, precioManual: 1430000.0 }, { descripcion: 'CASQUETE  6" TRIPALA 316SS', cantidad: 1.0, precioManual: 600000.0 }, { descripcion: 'Mecanizado Propelas CT1500', cantidad: 1.0, precioManual: 620000.0 }, { descripcion: 'Doblado casquete CT 6"', cantidad: 1.0, precioManual: 170000.0 }, { descripcion: 'Doblado Propelas CT1500', cantidad: 1.0, precioManual: 330000.0 }, { descripcion: 'SandBlasting CT1500', cantidad: 1.0, precioManual: 150000.0 } ] },
    { id: 156, categoria: 'PROPELAS', codigo: 'P3-OFCS', descripcion: 'Propela Tripala 1800 mm eje 2 1/2" con Casquete 316SS', precio: 3310000.0, bom: [ { descripcion: 'Material Propelas CT1800 316SS', cantidad: 1.0, precioManual: 1690000.0 }, { descripcion: 'CASQUETE 2 1/2" CT 316SS', cantidad: 1.0, precioManual: 280000.0 }, { descripcion: 'Mecanizado Propelas CT1800', cantidad: 1.0, precioManual: 680000.0 }, { descripcion: 'Doblado Propelas CT1800', cantidad: 1.0, precioManual: 480000.0 }, { descripcion: 'SandBlasting CT1800', cantidad: 1.0, precioManual: 180000.0 } ] },
    { id: 157, categoria: 'PROPELAS', codigo: 'P3-OGC', descripcion: 'Propela Tripala 1800 mm eje 3" con Casquete 304SS', precio: 2995000.0, bom: [ { descripcion: 'Material Propelas CT1800 304SS', cantidad: 1.0, precioManual: 1300000.0 }, { descripcion: 'CASQUETE 3" CT 304SS', cantidad: 1.0, precioManual: 280000.0 }, { descripcion: 'Doblado casquete CT1800', cantidad: 1.0, precioManual: 75000.0 }, { descripcion: 'Mecanizado Propelas CT1800', cantidad: 1.0, precioManual: 680000.0 }, { descripcion: 'Doblado Propelas CT1800', cantidad: 1.0, precioManual: 480000.0 }, { descripcion: 'SandBlasting CT1800', cantidad: 1.0, precioManual: 180000.0 } ] },
    { id: 158, categoria: 'PROPELAS', codigo: 'P3-OGCS', descripcion: 'Propela Tripala 1800 mm eje 3" con Casquete 316SS', precio: 3415000.0, bom: [ { descripcion: 'Material Propelas CT1800 316SS', cantidad: 1.0, precioManual: 1690000.0 }, { descripcion: 'CASQUETE 3" CT 316SS', cantidad: 1.0, precioManual: 310000.0 }, { descripcion: 'Doblado casquete CT1800 316SS', cantidad: 1.0, precioManual: 75000.0 }, { descripcion: 'Mecanizado Propelas CT1800', cantidad: 1.0, precioManual: 680000.0 }, { descripcion: 'Doblado Propelas CT1800', cantidad: 1.0, precioManual: 480000.0 }, { descripcion: 'SandBlasting CT1800', cantidad: 1.0, precioManual: 180000.0 } ] },
    { id: 159, categoria: 'PROPELAS', codigo: 'P3-OIC', descripcion: 'Propela Tripala 1800 mm eje 4" con Casquete 304SS', precio: 3055000.0, bom: [ { descripcion: 'Material Propelas CT1800 304SS', cantidad: 1.0, precioManual: 1300000.0 }, { descripcion: 'CASQUETE 4" CT 304SS', cantidad: 1.0, precioManual: 325000.0 }, { descripcion: 'Doblado casquete CT1800', cantidad: 1.0, precioManual: 90000.0 }, { descripcion: 'Mecanizado Propelas CT1800', cantidad: 1.0, precioManual: 680000.0 }, { descripcion: 'Doblado Propelas CT1800', cantidad: 1.0, precioManual: 480000.0 }, { descripcion: 'SandBlasting CT1800', cantidad: 1.0, precioManual: 180000.0 } ] },
    { id: 160, categoria: 'PROPELAS', codigo: 'P3-OICS', descripcion: 'Propela Tripala 1800 mm eje 4" con Casquete 316SS', precio: 3515000.0, bom: [ { descripcion: 'Material Propelas CT1800 316SS', cantidad: 1.0, precioManual: 1690000.0 }, { descripcion: 'CASQUETE 4" CT 316SS', cantidad: 1.0, precioManual: 350000.0 }, { descripcion: 'Doblado casquete CT 8"', cantidad: 1.0, precioManual: 135000.0 }, { descripcion: 'Mecanizado Propelas CT1800', cantidad: 1.0, precioManual: 680000.0 }, { descripcion: 'Doblado Propelas CT1800', cantidad: 1.0, precioManual: 480000.0 }, { descripcion: 'SandBlasting CT1800', cantidad: 1.0, precioManual: 180000.0 } ] },
    { id: 161, categoria: 'PROPELAS', codigo: 'P3-OJC', descripcion: 'Propela Tripala 1800 mm eje 6" con Casquete 304SS', precio: 3360000.0, bom: [ { descripcion: 'Material Propelas CT1800 304SS', cantidad: 1.0, precioManual: 1300000.0 }, { descripcion: 'CASQUETE 6" CT 316SS', cantidad: 1.0, precioManual: 550000.0 }, { descripcion: 'Doblado casquete CT 6"', cantidad: 1.0, precioManual: 170000.0 }, { descripcion: 'Mecanizado Propelas CT1800', cantidad: 1.0, precioManual: 680000.0 }, { descripcion: 'Doblado Propelas CT1800', cantidad: 1.0, precioManual: 480000.0 }, { descripcion: 'SandBlasting CT1800', cantidad: 1.0, precioManual: 180000.0 } ] },
    { id: 162, categoria: 'PROPELAS', codigo: 'P3-OJCS', descripcion: 'Propela Tripala 1800 mm eje 6" con Casquete 316SS', precio: 3800000.0, bom: [ { descripcion: 'Material Propelas CT1800 316SS', cantidad: 1.0, precioManual: 1690000.0 }, { descripcion: 'CASQUETE 6" CT 316SS', cantidad: 1.0, precioManual: 600000.0 }, { descripcion: 'Doblado casquete 6"', cantidad: 1.0, precioManual: 170000.0 }, { descripcion: 'Mecanizado Propelas CT1800', cantidad: 1.0, precioManual: 680000.0 }, { descripcion: 'Doblado Propelas CT1800', cantidad: 1.0, precioManual: 480000.0 }, { descripcion: 'SandBlasting CT1800', cantidad: 1.0, precioManual: 180000.0 } ] },
    { id: 163, categoria: 'PROPELAS', codigo: 'P3-OKC', descripcion: 'Propela Tripala 1800 mm eje 8" con Casquete 304SS', precio: 3425000.0, bom: [ { descripcion: 'Material Propelas CT1800 304SS', cantidad: 1.0, precioManual: 1300000.0 }, { descripcion: 'CASQUETE 8" CT 304SS', cantidad: 1.0, precioManual: 650000.0 }, { descripcion: 'Doblado casquete CT 8"', cantidad: 1.0, precioManual: 135000.0 }, { descripcion: 'Mecanizado Propelas CT1800', cantidad: 1.0, precioManual: 680000.0 }, { descripcion: 'Doblado Propelas CT1800', cantidad: 1.0, precioManual: 480000.0 }, { descripcion: 'SandBlasting CT1800', cantidad: 1.0, precioManual: 180000.0 } ] },
    { id: 164, categoria: 'PROPELAS', codigo: 'P3-OKCS', descripcion: 'Propela Tripala 1800 mm eje 8" con Casquete 316SS', precio: 3865000.0, bom: [ { descripcion: 'Material Propelas CT1800 316SS', cantidad: 1.0, precioManual: 1690000.0 }, { descripcion: 'CASQUETE 8" CT 316SS', cantidad: 1.0, precioManual: 700000.0 }, { descripcion: 'Doblado casquete CT 8"', cantidad: 1.0, precioManual: 135000.0 }, { descripcion: 'Mecanizado Propelas CT1800', cantidad: 1.0, precioManual: 680000.0 }, { descripcion: 'Doblado Propelas CT1800', cantidad: 1.0, precioManual: 480000.0 }, { descripcion: 'SandBlasting CT1800', cantidad: 1.0, precioManual: 180000.0 } ] },
    { id: 165, categoria: 'PROPELAS', codigo: 'P3-QGC', descripcion: 'Propela Tripala 2000 mm eje 3" con Casquete 304SS', precio: 3135000.0, bom: [ { descripcion: 'Material Propelas CT2000 304SS', cantidad: 1.0, precioManual: 1380000.0 }, { descripcion: 'CASQUETE 3" CT 304SS', cantidad: 1.0, precioManual: 280000.0 }, { descripcion: 'Doblado casquete CT 3"', cantidad: 1.0, precioManual: 75000.0 }, { descripcion: 'Mecanizado Propelas CT2000', cantidad: 1.0, precioManual: 720000.0 }, { descripcion: 'Doblado Propelas CT2000', cantidad: 1.0, precioManual: 480000.0 }, { descripcion: 'SandBlasting CT2000', cantidad: 1.0, precioManual: 200000.0 } ] },
    { id: 166, categoria: 'PROPELAS', codigo: 'P3-QIC', descripcion: 'Propela Tripala 2000 mm eje 4" con Casquete 304SS', precio: 3195000.0, bom: [ { descripcion: 'Material Propelas CT2000 304SS', cantidad: 1.0, precioManual: 1380000.0 }, { descripcion: 'CASQUETE 4" CT 304SS', cantidad: 1.0, precioManual: 325000.0 }, { descripcion: 'Doblado casquete CT 4"', cantidad: 1.0, precioManual: 90000.0 }, { descripcion: 'Mecanizado Propelas CT2000', cantidad: 1.0, precioManual: 720000.0 }, { descripcion: 'Doblado Propelas CT2000', cantidad: 1.0, precioManual: 480000.0 }, { descripcion: 'SandBlasting CT2000', cantidad: 1.0, precioManual: 200000.0 } ] },
    { id: 167, categoria: 'PROPELAS', codigo: 'P3-QJC', descripcion: 'Propela Tripala 2000 mm eje 6" con Casquete 304SS', precio: 3500000.0, bom: [ { descripcion: 'Material Propelas CT2000 304SS', cantidad: 1.0, precioManual: 1380000.0 }, { descripcion: 'CASQUETE 6" CT 304SS', cantidad: 1.0, precioManual: 550000.0 }, { descripcion: 'Doblado casquete CT 6"', cantidad: 1.0, precioManual: 170000.0 }, { descripcion: 'Mecanizado Propelas CT2000', cantidad: 1.0, precioManual: 720000.0 }, { descripcion: 'Doblado Propelas CT2000', cantidad: 1.0, precioManual: 480000.0 }, { descripcion: 'SandBlasting CT2000', cantidad: 1.0, precioManual: 200000.0 } ] },
    { id: 168, categoria: 'PROPELAS', codigo: 'P3-UIC', descripcion: 'Propela Tripala 2500 mm eje 4" con Casquete 304SS', precio: 4095000.0, bom: [ { descripcion: 'Material Propelas CT2500 304SS', cantidad: 1.0, precioManual: 2200000.0 }, { descripcion: 'CASQUETE 4" CT 304SS', cantidad: 1.0, precioManual: 325000.0 }, { descripcion: 'Doblado casquete CT 4"', cantidad: 1.0, precioManual: 90000.0 }, { descripcion: 'Mecanizado Propelas CT2500', cantidad: 1.0, precioManual: 750000.0 }, { descripcion: 'Doblado Propelas CT2500', cantidad: 1.0, precioManual: 480000.0 }, { descripcion: 'SandBlasting CT2500', cantidad: 1.0, precioManual: 250000.0 } ] },
    { id: 169, categoria: 'PROPELAS', codigo: 'P3-UKC', descripcion: 'Propela Tripala 2500 mm eje 8" con Casquete 304SS', precio: 4465000.0, bom: [ { descripcion: 'Material Propelas CT2500 304SS', cantidad: 1.0, precioManual: 2200000.0 }, { descripcion: 'CASQUETE 8" CT 304SS', cantidad: 1.0, precioManual: 650000.0 }, { descripcion: 'Doblado casquete CT 8"', cantidad: 1.0, precioManual: 135000.0 }, { descripcion: 'Mecanizado Propelas CT2500', cantidad: 1.0, precioManual: 750000.0 }, { descripcion: 'Doblado Propelas CT2500', cantidad: 1.0, precioManual: 480000.0 }, { descripcion: 'SandBlasting CT2500', cantidad: 1.0, precioManual: 250000.0 } ] },
    { id: 170, categoria: 'PROPELAS', codigo: 'P3-VJC', descripcion: 'Propela Tripala 3000 mm eje 6" con Casquete 304SS', precio: 4820000.0, bom: [ { descripcion: 'Material Propelas CT3000 304SS', cantidad: 1.0, precioManual: 2560000.0 }, { descripcion: 'CASQUETE 6" CT 304SS', cantidad: 1.0, precioManual: 550000.0 }, { descripcion: 'Doblado casquete CT 6"', cantidad: 1.0, precioManual: 170000.0 }, { descripcion: 'Mecanizado Propelas CT3000', cantidad: 1.0, precioManual: 980000.0 }, { descripcion: 'Doblado Propelas CT3000', cantidad: 1.0, precioManual: 260000.0 }, { descripcion: 'SandBlasting CT3000', cantidad: 1.0, precioManual: 300000.0 } ] },
    { id: 171, categoria: 'PROPELAS', codigo: 'P3-VKC', descripcion: 'Propela Tripala 3000 mm eje 8" con Casquete 304SS', precio: 5185000.0, bom: [ { descripcion: 'Material Propelas CT3000 304SS', cantidad: 1.0, precioManual: 2560000.0 }, { descripcion: 'CASQUETE 8" CT 304SS', cantidad: 1.0, precioManual: 650000.0 }, { descripcion: 'Doblado casquete CT 8"', cantidad: 1.0, precioManual: 135000.0 }, { descripcion: 'Mecanizado Propelas CT3000', cantidad: 1.0, precioManual: 980000.0 }, { descripcion: 'Doblado Propelas CT3000', cantidad: 1.0, precioManual: 560000.0 }, { descripcion: 'SandBlasting CT3000', cantidad: 1.0, precioManual: 300000.0 } ] },
    { id: 172, categoria: 'PROPELAS', codigo: 'P4-EBM', descripcion: 'Propela Gcaudal 400 mm eje 1" con Manzana 304SS', precio: 526250.0, bom: [ { descripcion: 'Material Propelas GC400 304SS', cantidad: 1.0, precioManual: 120000.0 }, { descripcion: 'Barra de 1 1/2" * 0,15 m 304SS', cantidad: 0.15, precioManual: 87000.0 }, { descripcion: 'Maquinado de manzana de 1 1/2"', cantidad: 1.0, precioManual: 178200.0 }, { descripcion: 'Mecanizado Propelas GC400', cantidad: 1.0, precioManual: 170000.0 }, { descripcion: 'SandBlasting GC400', cantidad: 1.0, precioManual: 45000.0 } ] },
    { id: 173, categoria: 'PROPELAS', codigo: 'P4-GCM', descripcion: 'Propela Gcaudal 500 mm eje 1 1/4" con Manzana 304SS', precio: 743100.0, bom: [ { descripcion: 'Material Propelas GC500', cantidad: 1.0, precioManual: 230000.0 }, { descripcion: 'Barra de 2" * 0,15 m 304SS', cantidad: 0.15, precioManual: 154000.0 }, { descripcion: 'Maquinado de manzana de 2"', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'Mecanizado Propelas GC500', cantidad: 1.0, precioManual: 240000.0 }, { descripcion: 'SandBlasting GC500', cantidad: 1.0, precioManual: 50000.0 } ] },
    { id: 174, categoria: 'PROPELAS', codigo: 'P4-IEC', descripcion: 'Propela Gcaudal 600 mm eje 2" con Casquete 304SS', precio: 690000.0, bom: [ { descripcion: 'Material Propelas GC600 304SS', cantidad: 1.0, precioManual: 250000.0 }, { descripcion: 'CASQUETE 2" GC 304SS', cantidad: 1.0, precioManual: 140000.0 }, { descripcion: 'Mecanizado Propelas GC600', cantidad: 1.0, precioManual: 240000.0 }, { descripcion: 'SandBlasting GC600', cantidad: 1.0, precioManual: 60000.0 } ] },
    { id: 175, categoria: 'PROPELAS', codigo: 'P4-IECS', descripcion: 'Propela Gcaudal 600 mm eje 2" con Casquete 316SS', precio: 885000.0, bom: [ { descripcion: 'Material Propelas GC600 316SS', cantidad: 1.0, precioManual: 325000.0 }, { descripcion: 'CASQUETE 2" GC 316SS', cantidad: 1.0, precioManual: 260000.0 }, { descripcion: 'Mecanizado Propelas GC600', cantidad: 1.0, precioManual: 240000.0 }, { descripcion: 'SandBlasting GC600', cantidad: 1.0, precioManual: 60000.0 } ] },
    { id: 176, categoria: 'PROPELAS', codigo: 'P4-KEC', descripcion: 'Propela Gcaudal 800 mm eje 2" con Casquete 304SS', precio: 820000.0, bom: [ { descripcion: 'Material Propelas GC800', cantidad: 1.0, precioManual: 300000.0 }, { descripcion: 'CASQUETE 2" GC 304SS', cantidad: 1.0, precioManual: 140000.0 }, { descripcion: 'Mecanizado Propelas GC800', cantidad: 1.0, precioManual: 300000.0 }, { descripcion: 'SandBlasting GC800', cantidad: 1.0, precioManual: 80000.0 } ] },
    { id: 177, categoria: 'PROPELAS', codigo: 'P4-LFC', descripcion: 'Propela Gcaudal 1000 mm eje 2 1/2" con Casquete 304SS', precio: 1356000.0, bom: [ { descripcion: 'Material Propelas GC1000 304SS', cantidad: 1.0, precioManual: 420000.0 }, { descripcion: 'CASQUETE 2 1/2" GC 304SS', cantidad: 1.0, precioManual: 180000.0 }, { descripcion: 'Mecanizado Propelas GC1000', cantidad: 1.0, precioManual: 476000.0 }, { descripcion: 'Doblado Propelas GC1000', cantidad: 1.0, precioManual: 180000.0 }, { descripcion: 'SandBlasting GC1000', cantidad: 1.0, precioManual: 100000.0 } ] },
    { id: 178, categoria: 'PROPELAS', codigo: 'P4-LGC', descripcion: 'Propela Gcaudal 1000 mm eje 3" con Casquete 304SS', precio: 1486000.0, bom: [ { descripcion: 'Material Propelas GC1000 304SS', cantidad: 1.0, precioManual: 420000.0 }, { descripcion: 'CASQUETE 3" GC 304SS', cantidad: 1.0, precioManual: 310000.0 }, { descripcion: 'Mecanizado Propelas GC1000', cantidad: 1.0, precioManual: 476000.0 }, { descripcion: 'Doblado Propelas GC1000', cantidad: 1.0, precioManual: 180000.0 }, { descripcion: 'SandBlasting GC1000', cantidad: 1.0, precioManual: 100000.0 } ] },
    { id: 179, categoria: 'PROPELAS', codigo: 'P4-LIC', descripcion: 'Propela Gcaudal 1000 mm eje 4" con Casquete 304SS', precio: 1516000.0, bom: [ { descripcion: 'Material Propelas GC1000 304SS', cantidad: 1.0, precioManual: 420000.0 }, { descripcion: 'CASQUETE 4" GC 304SS', cantidad: 1.0, precioManual: 340000.0 }, { descripcion: 'Mecanizado Propelas GC1000', cantidad: 1.0, precioManual: 476000.0 }, { descripcion: 'Doblado Propelas GC1000', cantidad: 1.0, precioManual: 180000.0 }, { descripcion: 'SandBlasting GC1000', cantidad: 1.0, precioManual: 100000.0 } ] },
    { id: 180, categoria: 'PROPELAS', codigo: 'P4-LJC', descripcion: 'Propela Gcaudal 1000 mm eje 6" con Casquete 304SS', precio: 1896000.0, bom: [ { descripcion: 'Material Propelas GC1000 304SS', cantidad: 1.0, precioManual: 420000.0 }, { descripcion: 'CASQUETE 6" GC 304SS', cantidad: 1.0, precioManual: 550000.0 }, { descripcion: 'Mecanizado Propelas GC1000', cantidad: 1.0, precioManual: 476000.0 }, { descripcion: 'Doblado Propelas GC1000', cantidad: 1.0, precioManual: 180000.0 }, { descripcion: 'Doblado Casquete 6" GC', cantidad: 1.0, precioManual: 170000.0 }, { descripcion: 'SandBlasting GC1000', cantidad: 1.0, precioManual: 100000.0 } ] },
    { id: 181, categoria: 'PROPELAS', codigo: 'P4-LJCS', descripcion: 'Propela Gcaudal 1000 mm eje 6" con Casquete 316SS', precio: 2626000.0, bom: [ { descripcion: 'Material Propelas GC1000 316SS', cantidad: 1.0, precioManual: 1100000.0 }, { descripcion: 'CASQUETE 6" GC 316SS', cantidad: 1.0, precioManual: 600000.0 }, { descripcion: 'Mecanizado Propelas GC1000', cantidad: 1.0, precioManual: 476000.0 }, { descripcion: 'Doblado Propelas GC1000', cantidad: 1.0, precioManual: 180000.0 }, { descripcion: 'Doblado Casquete 6" GC', cantidad: 1.0, precioManual: 170000.0 }, { descripcion: 'SandBlasting GC1000', cantidad: 1.0, precioManual: 100000.0 } ] },
    { id: 182, categoria: 'PROPELAS', codigo: 'P4-MIC', descripcion: 'Propela Gcaudal 1200 mm eje 4" con Casquete 304SS', precio: 2216000.0, bom: [ { descripcion: 'Material Propelas GC1200 304SS', cantidad: 1.0, precioManual: 1020000.0 }, { descripcion: 'CASQUETE 4" GC 304SS', cantidad: 1.0, precioManual: 340000.0 }, { descripcion: 'Mecanizado Propelas GC1200', cantidad: 1.0, precioManual: 476000.0 }, { descripcion: 'Doblado Propelas GC1200', cantidad: 1.0, precioManual: 260000.0 }, { descripcion: 'SandBlasting GC1200', cantidad: 1.0, precioManual: 120000.0 } ] },
    { id: 183, categoria: 'PROPELAS', codigo: 'P4-NJC', descripcion: 'Propela Gcaudal 1500 mm eje 6" con Casquete 304SS', precio: 3150000.0, bom: [ { descripcion: 'Material Propelas GC1500 304SS', cantidad: 1.0, precioManual: 1400000.0 }, { descripcion: 'CASQUETE 6" GC 304SS', cantidad: 1.0, precioManual: 450000.0 }, { descripcion: 'Mecanizado Propelas GC1500', cantidad: 1.0, precioManual: 650000.0 }, { descripcion: 'Doblado Propelas GC1500', cantidad: 1.0, precioManual: 330000.0 }, { descripcion: 'Doblado Casquete 6" GC', cantidad: 1.0, precioManual: 170000.0 }, { descripcion: 'SandBlasting GC1500', cantidad: 1.0, precioManual: 150000.0 } ] },
    { id: 184, categoria: 'PROPELAS', codigo: 'P4-NJCS', descripcion: 'Propela Gcaudal 1500 mm eje 6" con Casquete 316SS', precio: 3650000.0, bom: [ { descripcion: 'Material Propelas GC1500 316SS', cantidad: 1.0, precioManual: 1750000.0 }, { descripcion: 'CASQUETE 6" GC 316SS', cantidad: 1.0, precioManual: 600000.0 }, { descripcion: 'Mecanizado Propelas GC1500', cantidad: 1.0, precioManual: 650000.0 }, { descripcion: 'Doblado Propelas GC1500', cantidad: 1.0, precioManual: 330000.0 }, { descripcion: 'Doblado Casquete 6" GC', cantidad: 1.0, precioManual: 170000.0 }, { descripcion: 'SandBlasting GC1500', cantidad: 1.0, precioManual: 150000.0 } ] },
    { id: 185, categoria: 'PROPELAS', codigo: 'P4-OLC', descripcion: 'Propela Gcaudal 1800 mm eje 10" con Casquete 304SS', precio: 3990000.0, bom: [ { descripcion: 'Material Propelas GC1800 304SS', cantidad: 1.0, precioManual: 1700000.0 }, { descripcion: 'CASQUETE 10" GC 304SS', cantidad: 1.0, precioManual: 650000.0 }, { descripcion: 'Mecanizado Propelas GC1800', cantidad: 1.0, precioManual: 700000.0 }, { descripcion: 'Doblado Propelas GC1800', cantidad: 1.0, precioManual: 480000.0 }, { descripcion: 'Doblado Casquete 10" GC', cantidad: 1.0, precioManual: 280000.0 }, { descripcion: 'SandBlasting GC1800', cantidad: 1.0, precioManual: 180000.0 } ] },
    { id: 186, categoria: 'PROPELAS', codigo: 'P4-OLCS', descripcion: 'Propela Gcaudal 1800 mm eje 10" con Casquete 316SS', precio: 4630000.0, bom: [ { descripcion: 'Material Propelas GC1800 316SS', cantidad: 1.0, precioManual: 2210000.0 }, { descripcion: 'CASQUETE 10" GC 316SS', cantidad: 1.0, precioManual: 780000.0 }, { descripcion: 'Mecanizado Propelas GC1800', cantidad: 1.0, precioManual: 700000.0 }, { descripcion: 'Doblado Propelas GC1800', cantidad: 1.0, precioManual: 480000.0 }, { descripcion: 'Doblado Casquete 10" GC', cantidad: 1.0, precioManual: 280000.0 }, { descripcion: 'SandBlasting GC1800', cantidad: 1.0, precioManual: 180000.0 } ] },
    { id: 187, categoria: 'PROPELAS', codigo: 'P4-RIC', descripcion: 'Propela Gcaudal 1400 mm eje 4" con Casquete 304SS', precio: 2670000.0, bom: [ { descripcion: 'Material Propelas GC1400 304SS', cantidad: 1.0, precioManual: 1300000.0 }, { descripcion: 'CASQUETE 4" GC 304SS', cantidad: 1.0, precioManual: 340000.0 }, { descripcion: 'Mecanizado Propelas GC1400', cantidad: 1.0, precioManual: 560000.0 }, { descripcion: 'Doblado Propelas GC1400', cantidad: 1.0, precioManual: 330000.0 }, { descripcion: 'SandBlasting GC1400', cantidad: 1.0, precioManual: 140000.0 } ] },
    { id: 188, categoria: 'PROPELAS', codigo: 'P4-SIC', descripcion: 'Propela Gcaudal 1600 mm eje 4" con Casquete 304SS', precio: 3220000.0, bom: [ { descripcion: 'Material Propelas GC1600 304SS', cantidad: 1.0, precioManual: 1500000.0 }, { descripcion: 'CASQUETE 4" GC 304SS', cantidad: 1.0, precioManual: 340000.0 }, { descripcion: 'Mecanizado Propelas GC1600', cantidad: 1.0, precioManual: 650000.0 }, { descripcion: 'Doblado Propelas GC1600', cantidad: 1.0, precioManual: 400000.0 }, { descripcion: 'Doblado Casquete 4" GC', cantidad: 1.0, precioManual: 170000.0 }, { descripcion: 'SandBlasting GC1600', cantidad: 1.0, precioManual: 160000.0 } ] },
    { id: 189, categoria: 'PROPELAS', codigo: 'P4-SJC', descripcion: 'Propela Gcaudal 1600 mm eje 6" con Casquete 304SS', precio: 3570000.0, bom: [ { descripcion: 'Material Propelas GC1600 304SS', cantidad: 1.0, precioManual: 1500000.0 }, { descripcion: 'CASQUETE 6" GC 304SS', cantidad: 1.0, precioManual: 450000.0 }, { descripcion: 'Mecanizado Propelas GC1600', cantidad: 1.0, precioManual: 650000.0 }, { descripcion: 'Doblado Propelas GC1600', cantidad: 1.0, precioManual: 400000.0 }, { descripcion: 'Doblado Casquete 6" GC', cantidad: 1.0, precioManual: 170000.0 }, { descripcion: 'SandBlasting GC1600', cantidad: 1.0, precioManual: 400000.0 } ] },
    { id: 190, categoria: 'PROPELAS', codigo: 'P5-ECM', descripcion: 'Propela Bipala 400 mm eje 1 1/4" con Manzana 304SS', precio: 617720.0, bom: [ { descripcion: 'Material Propelas CB400', cantidad: 1.0, precioManual: 150000.0 }, { descripcion: 'Barra de 2" * 0,15 m 304SS', cantidad: 0.18, precioManual: 154000.0 }, { descripcion: 'Maquinado de manzana de 2"', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'Mecanizado Propelas CB400', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'SandBlasting CB400', cantidad: 1.0, precioManual: 40000.0 } ] },
    { id: 191, categoria: 'PROPELAS', codigo: 'P5-GCM', descripcion: 'Propela Bipala 500 mm eje 1 1/4" con Manzana 304SS', precio: 680400.0, bom: [ { descripcion: 'Material Propelas CB500 304SS', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'Barra de 2" * 0,1 m 304SS', cantidad: 0.1, precioManual: 154000.0 }, { descripcion: 'Maquinado de manzana de 2"', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'Mecanizado Propelas CB500', cantidad: 1.0, precioManual: 215000.0 }, { descripcion: 'SandBlasting CB5700', cantidad: 1.0, precioManual: 50000.0 } ] },
    { id: 192, categoria: 'PROPELAS', codigo: 'P5-GEC', descripcion: 'Propela Bipala 500 mm eje 2" con Manzana 304SS', precio: 705000.0, bom: [ { descripcion: 'Material Propelas CB500 304SS', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'CASQUETE  2" BIPALA 304SS', cantidad: 1.0, precioManual: 150000.0 }, { descripcion: 'Mecanizado Propelas CB500', cantidad: 1.0, precioManual: 215000.0 }, { descripcion: 'Doblado casquete CB 2"', cantidad: 1.0, precioManual: 90000.0 }, { descripcion: 'SandBlasting CB500', cantidad: 1.0, precioManual: 50000.0 } ] },
    { id: 193, categoria: 'PROPELAS', codigo: 'P5-IFC', descripcion: 'Propela Bipala 600 mm eje 2 1/2" con Casquete 304SS', precio: 720000.0, bom: [ { descripcion: 'Material Propelas CB600 304SS', cantidad: 1.0, precioManual: 250000.0 }, { descripcion: 'CASQUETE 2 1/2" CB 304SS', cantidad: 1.0, precioManual: 180000.0 }, { descripcion: 'Mecanizado Propelas CB600', cantidad: 1.0, precioManual: 230000.0 }, { descripcion: 'SandBlasting CB600', cantidad: 1.0, precioManual: 60000.0 } ] },
    { id: 194, categoria: 'PROPELAS', codigo: 'P5-KEC', descripcion: 'Propela Bipala 800 eje 2" con Casquete 304SS', precio: 965000.0, bom: [ { descripcion: 'Material Propelas CB800', cantidad: 1.0, precioManual: 335000.0 }, { descripcion: 'CASQUETE  1 1/2" BIPALA 304SS', cantidad: 1.0, precioManual: 150000.0 }, { descripcion: 'Mecanizado Propelas CB800', cantidad: 1.0, precioManual: 310000.0 }, { descripcion: 'Doblado casquete CT 2"', cantidad: 1.0, precioManual: 90000.0 }, { descripcion: 'SandBlasting CB800', cantidad: 1.0, precioManual: 80000.0 } ] },
    { id: 195, categoria: 'PROPELAS', codigo: 'P5-KDC', descripcion: 'Propela Bipala 800 eje 1 1/2" con Casquete 304SS', precio: 845000.0, bom: [ { descripcion: 'Material Propelas CB800 304SS', cantidad: 1.0, precioManual: 335000.0 }, { descripcion: 'CASQUETE 1 1/2" CB 304SS', cantidad: 1.0, precioManual: 120000.0 }, { descripcion: 'Mecanizado Propelas CB800', cantidad: 1.0, precioManual: 310000.0 }, { descripcion: 'SandBlasting CB800', cantidad: 1.0, precioManual: 80000.0 } ] },
    { id: 196, categoria: 'PROPELAS', codigo: 'P5-KGC', descripcion: 'Propela Bipala 800 mm eje 3" con Casquete 304SS', precio: 1005000.0, bom: [ { descripcion: 'Material Propelas CB800 304SS', cantidad: 1.0, precioManual: 335000.0 }, { descripcion: 'CASQUETE 3" CB 304SS', cantidad: 1.0, precioManual: 230000.0 }, { descripcion: 'Mecanizado Propelas CB800', cantidad: 1.0, precioManual: 310000.0 }, { descripcion: 'Doblez CB800', cantidad: 1.0, precioManual: 50000.0 }, { descripcion: 'SandBlasting CB800', cantidad: 1.0, precioManual: 80000.0 } ] },
    { id: 197, categoria: 'PROPELAS', codigo: 'P5-LDC', descripcion: 'Propela Bipala 1000 mm eje 1 1/2" con Casquete 304SS', precio: 920000.0, bom: [ { descripcion: 'Material Propelas CB1000 304SS', cantidad: 1.0, precioManual: 250000.0 }, { descripcion: 'CASQUETE 1 1/2" CB 304SS', cantidad: 1.0, precioManual: 120000.0 }, { descripcion: 'Mecanizado Propelas CB1000', cantidad: 1.0, precioManual: 450000.0 }, { descripcion: 'SandBlasting CB1000', cantidad: 1.0, precioManual: 100000.0 } ] },
    { id: 198, categoria: 'PROPELAS', codigo: 'P5-LIC', descripcion: 'Propela Bipala 1000 mm eje 4" con Casquete 304SS', precio: 1080000.0, bom: [ { descripcion: 'Material Propelas CB1000 304SS', cantidad: 1.0, precioManual: 250000.0 }, { descripcion: 'CASQUETE 4" CB 304SS', cantidad: 1.0, precioManual: 280000.0 }, { descripcion: 'Mecanizado Propelas CB1000', cantidad: 1.0, precioManual: 450000.0 }, { descripcion: 'SandBlasting CB1000', cantidad: 1.0, precioManual: 100000.0 } ] },
    { id: 199, categoria: 'PROPELAS', codigo: 'P5-MFC', descripcion: 'Propela Bipala 1200 mm eje 2 1/2" con Casquete 304SS', precio: 1240000.0, bom: [ { descripcion: 'Material Propelas CB1200 304SS', cantidad: 1.0, precioManual: 300000.0 }, { descripcion: 'CASQUETE 2 1/2" CB 304SS', cantidad: 1.0, precioManual: 180000.0 }, { descripcion: 'Doblado casquete CB 2 1/2"', cantidad: 1.0, precioManual: 90000.0 }, { descripcion: 'Mecanizado Propelas CB1200', cantidad: 1.0, precioManual: 500000.0 }, { descripcion: 'Doblado Propelas CB1200', cantidad: 1.0, precioManual: 50000.0 }, { descripcion: 'SandBlasting CB1200', cantidad: 1.0, precioManual: 120000.0 } ] },
    { id: 200, categoria: 'PROPELAS', codigo: 'P5-MGC', descripcion: 'Propela Bipala 1200 mm eje 3" con Casquete 304SS', precio: 1290000.0, bom: [ { descripcion: 'Material Propelas CB1200 304SS', cantidad: 1.0, precioManual: 300000.0 }, { descripcion: 'CASQUETE 3" CB 304SS', cantidad: 1.0, precioManual: 230000.0 }, { descripcion: 'Doblado casquete CB 3"', cantidad: 1.0, precioManual: 90000.0 }, { descripcion: 'Mecanizado Propelas CB1200', cantidad: 1.0, precioManual: 500000.0 }, { descripcion: 'Doblado Propelas CB1200', cantidad: 1.0, precioManual: 50000.0 }, { descripcion: 'SandBlasting CB1200', cantidad: 1.0, precioManual: 120000.0 } ] },
    { id: 201, categoria: 'PROPELAS', codigo: 'P5-NGC', descripcion: 'Propela Bipala 1500 mm eje 3" con Casquete 304SS', precio: 1670000.0, bom: [ { descripcion: 'Material Propelas CB1500 304SS', cantidad: 1.0, precioManual: 620000.0 }, { descripcion: 'CASQUETE 3" CB 304SS', cantidad: 1.0, precioManual: 230000.0 }, { descripcion: 'Doblado casquete CB 3"', cantidad: 1.0, precioManual: 90000.0 }, { descripcion: 'Mecanizado Propelas CB1500', cantidad: 1.0, precioManual: 530000.0 }, { descripcion: 'Doblado Propelas CB1500', cantidad: 1.0, precioManual: 50000.0 }, { descripcion: 'SandBlasting CB1500', cantidad: 1.0, precioManual: 150000.0 } ] },
    { id: 202, categoria: 'PROPELAS', codigo: 'P5-QEC', descripcion: 'Propela Bipala 2000 mm eje 2 " con Casquete 304SS', precio: 2870000.0, bom: [ { descripcion: 'Material Propelas CB2000 304SS', cantidad: 1.0, precioManual: 990000.0 }, { descripcion: 'CASQUETE 4" CB 304SS', cantidad: 1.0, precioManual: 280000.0 }, { descripcion: 'Doblado casquete CB2000', cantidad: 1.0, precioManual: 650000.0 }, { descripcion: 'Mecanizado Propelas CB2000', cantidad: 1.0, precioManual: 650000.0 }, { descripcion: 'Doblado Propelas CB2000', cantidad: 1.0, precioManual: 100000.0 }, { descripcion: 'SandBlasting CB2000', cantidad: 1.0, precioManual: 200000.0 } ] },
    { id: 203, categoria: 'PROPELAS', codigo: 'P5-QFC', descripcion: 'Propela Bipala 2000 mm eje 2 1/2" con Casquete 304SS', precio: 2210000.0, bom: [ { descripcion: 'Material Propelas CB2000 304SS', cantidad: 1.0, precioManual: 990000.0 }, { descripcion: 'CASQUETE 2 1/2" CB 304SS', cantidad: 1.0, precioManual: 180000.0 }, { descripcion: 'Doblado casquete CB 2 1/2', cantidad: 1.0, precioManual: 90000.0 }, { descripcion: 'Mecanizado Propelas CB2000', cantidad: 1.0, precioManual: 650000.0 }, { descripcion: 'Doblado Propelas CB2000', cantidad: 1.0, precioManual: 100000.0 }, { descripcion: 'SandBlasting CB2000', cantidad: 1.0, precioManual: 200000.0 } ] },
    { id: 204, categoria: 'PROPELAS', codigo: 'P5-QGC', descripcion: 'Propela Bipala 2000 mm eje 3" con Casquete 304SS', precio: 2260000.0, bom: [ { descripcion: 'Material Propelas CB2000 304SS', cantidad: 1.0, precioManual: 990000.0 }, { descripcion: 'CASQUETE 3" CB 304SS', cantidad: 1.0, precioManual: 230000.0 }, { descripcion: 'Doblado casquete CB2000', cantidad: 1.0, precioManual: 90000.0 }, { descripcion: 'Mecanizado Propelas CB2000', cantidad: 1.0, precioManual: 650000.0 }, { descripcion: 'Doblado Propelas CB2000', cantidad: 1.0, precioManual: 100000.0 }, { descripcion: 'SandBlasting CB2000', cantidad: 1.0, precioManual: 200000.0 } ] },
    { id: 205, categoria: 'PROPELAS', codigo: 'P5-QJCS', descripcion: 'Propela Bipala 2000 mm eje 6" con Casquete 316SS', precio: 2640000.0, bom: [ { descripcion: 'Material Propelas CB2000 316SS', cantidad: 1.0, precioManual: 1100000.0 }, { descripcion: 'CASQUETE 6" CB 316SS', cantidad: 1.0, precioManual: 420000.0 }, { descripcion: 'Doblado casquete CB2000', cantidad: 1.0, precioManual: 170000.0 }, { descripcion: 'Mecanizado Propelas CB2000', cantidad: 1.0, precioManual: 650000.0 }, { descripcion: 'Doblado Propelas CB2000', cantidad: 1.0, precioManual: 100000.0 }, { descripcion: 'SandBlasting CB2000', cantidad: 1.0, precioManual: 200000.0 } ] },
    { id: 206, categoria: 'PROPELAS', codigo: 'P5-QKCS', descripcion: 'Propela Bipala 2000 mm eje 8" con Casquete 316SS', precio: 2676000.0, bom: [ { descripcion: 'Material Propelas CB2000 316SS', cantidad: 1.0, precioManual: 1100000.0 }, { descripcion: 'CASQUETE 8" CB 316SS', cantidad: 1.0, precioManual: 456000.0 }, { descripcion: 'Doblado casquete CB2000', cantidad: 1.0, precioManual: 170000.0 }, { descripcion: 'Mecanizado Propelas CB2000', cantidad: 1.0, precioManual: 650000.0 }, { descripcion: 'Doblado Propelas CB2000', cantidad: 1.0, precioManual: 100000.0 }, { descripcion: 'SandBlasting CB2000', cantidad: 1.0, precioManual: 200000.0 } ] },
    { id: 207, categoria: 'PROPELAS', codigo: 'P5-SEC', descripcion: 'Propela Bipala 1600 mm eje 2" con Casquete 304SS', precio: 1708333.3333333335, bom: [ { descripcion: 'Material Propelas CB1600 304SS', cantidad: 1.0, precioManual: 708333.3333333334 }, { descripcion: 'CASQUETE 2" CB 304SS', cantidad: 1.0, precioManual: 150000.0 }, { descripcion: 'Doblado casquete CB 2"', cantidad: 1.0, precioManual: 90000.0 }, { descripcion: 'Mecanizado Propelas CB1600', cantidad: 1.0, precioManual: 550000.0 }, { descripcion: 'Doblado Propelas CB1600', cantidad: 1.0, precioManual: 50000.0 }, { descripcion: 'SandBlasting CB1600', cantidad: 1.0, precioManual: 160000.0 } ] },
    { id: 208, categoria: 'PROPELAS', codigo: 'P5-SECS', descripcion: 'Propela Bipala 1600 mm eje 2" con Casquete 316SS', precio: 1850000.0, bom: [ { descripcion: 'Material Propelas CB1600 316SS', cantidad: 1.0, precioManual: 850000.0 }, { descripcion: 'CASQUETE 2" CB 316SS', cantidad: 1.0, precioManual: 240000.0 }, { descripcion: 'Mecanizado Propelas CB1600', cantidad: 1.0, precioManual: 550000.0 }, { descripcion: 'Doblado Propelas CB1600', cantidad: 1.0, precioManual: 50000.0 }, { descripcion: 'SandBlasting CB1600', cantidad: 1.0, precioManual: 160000.0 } ] },
    { id: 209, categoria: 'PROPELAS', codigo: 'P5-SFC', descripcion: 'Propela Bipala 1600 mm eje 2 1/2" con Casquete 316SS', precio: 1818333.3333333335, bom: [ { descripcion: 'Material Propelas CB1600 304SS', cantidad: 1.0, precioManual: 708333.3333333334 }, { descripcion: 'CASQUETE 2 1/2" CB 304SS', cantidad: 1.0, precioManual: 260000.0 }, { descripcion: 'Doblado casquete CB 2 1/2"', cantidad: 1.0, precioManual: 90000.0 }, { descripcion: 'Mecanizado Propelas CB1600', cantidad: 1.0, precioManual: 550000.0 }, { descripcion: 'Doblado Propelas CB1600', cantidad: 1.0, precioManual: 50000.0 }, { descripcion: 'SandBlasting CB1600', cantidad: 1.0, precioManual: 160000.0 } ] },
    { id: 210, categoria: 'PROPELAS', codigo: 'P5-SGC', descripcion: 'Propela Bipala 1600 mm eje 3" con Casquete 304SS', precio: 1788333.3333333335, bom: [ { descripcion: 'Material Propelas CB1600 304SS', cantidad: 1.0, precioManual: 708333.3333333334 }, { descripcion: 'CASQUETE 3" CB 304SS', cantidad: 1.0, precioManual: 230000.0 }, { descripcion: 'Doblado casquete CB 3"', cantidad: 1.0, precioManual: 90000.0 }, { descripcion: 'Mecanizado Propelas CB1600', cantidad: 1.0, precioManual: 550000.0 }, { descripcion: 'Doblado Propelas CB1600', cantidad: 1.0, precioManual: 50000.0 }, { descripcion: 'SandBlasting CB1600', cantidad: 1.0, precioManual: 160000.0 } ] },
    { id: 211, categoria: 'PROPELAS', codigo: 'P5-SGCS', descripcion: 'Propela Bipala 1600 mm eje 3" con Casquete 316SS', precio: 1976000.0, bom: [ { descripcion: 'Material Propelas CB1600 316SS', cantidad: 1.0, precioManual: 850000.0 }, { descripcion: 'CASQUETE 3" CB 316SS', cantidad: 1.0, precioManual: 276000.0 }, { descripcion: 'Doblado casquete CB 3"', cantidad: 1.0, precioManual: 90000.0 }, { descripcion: 'Mecanizado Propelas CB1600', cantidad: 1.0, precioManual: 550000.0 }, { descripcion: 'Doblado Propelas CB1600', cantidad: 1.0, precioManual: 50000.0 }, { descripcion: 'SandBlasting CB1600', cantidad: 1.0, precioManual: 160000.0 } ] },
    { id: 212, categoria: 'PROPELAS', codigo: 'P5-SIC', descripcion: 'Propela Bipala 1600 mm eje 4" con Casquete 304SS', precio: 1868333.3333333335, bom: [ { descripcion: 'Material Propelas CB1600 304SS', cantidad: 1.0, precioManual: 708333.3333333334 }, { descripcion: 'CASQUETE 4" CB 304SS', cantidad: 1.0, precioManual: 280000.0 }, { descripcion: 'Doblado casquete CB 4"', cantidad: 1.0, precioManual: 120000.0 }, { descripcion: 'Mecanizado Propelas CB1600', cantidad: 1.0, precioManual: 550000.0 }, { descripcion: 'Doblado Propelas CB1600', cantidad: 1.0, precioManual: 50000.0 }, { descripcion: 'SandBlasting CB1600', cantidad: 1.0, precioManual: 160000.0 } ] },
    { id: 213, categoria: 'PROPELAS', codigo: 'P5-SICS', descripcion: 'Propela Bipala 1600 mm eje 4" con Casquete 316SS', precio: 2066000.0, bom: [ { descripcion: 'Material Propelas CB1600 316SS', cantidad: 1.0, precioManual: 850000.0 }, { descripcion: 'CASQUETE 4" CB 316SS', cantidad: 1.0, precioManual: 336000.0 }, { descripcion: 'Doblado casquete CB 4"', cantidad: 1.0, precioManual: 120000.0 }, { descripcion: 'Mecanizado Propelas CB1600', cantidad: 1.0, precioManual: 550000.0 }, { descripcion: 'Doblado Propelas CB1600', cantidad: 1.0, precioManual: 50000.0 }, { descripcion: 'SandBlasting CB1600', cantidad: 1.0, precioManual: 160000.0 } ] },
    { id: 214, categoria: 'PROPELAS', codigo: 'P5-SKCS', descripcion: 'Propela Bipala 1600 mm eje 8" con Casquete 316SS', precio: 2116000.0, bom: [ { descripcion: 'Material Propelas CB1600 316SS', cantidad: 1.0, precioManual: 850000.0 }, { descripcion: 'CASQUETE 8" CB 316SS', cantidad: 1.0, precioManual: 456000.0 }, { descripcion: 'Doblado casquete CB1600', cantidad: 1.0, precioManual: 50000.0 }, { descripcion: 'Mecanizado Propelas CB1600', cantidad: 1.0, precioManual: 550000.0 }, { descripcion: 'Doblado Propelas CB1600', cantidad: 1.0, precioManual: 50000.0 }, { descripcion: 'SandBlasting CB1600', cantidad: 1.0, precioManual: 160000.0 } ] },
    { id: 215, categoria: 'PROPELAS', codigo: 'P5-TIC', descripcion: 'Propela Bipala 3600 mm eje 4" con Casquete 304SS', precio: 3970000.0, bom: [ { descripcion: 'Material Propelas CB3600 304SS', cantidad: 1.0, precioManual: 1900000.0 }, { descripcion: 'CASQUETE 4" CB 304SS', cantidad: 1.0, precioManual: 280000.0 }, { descripcion: 'Doblado casquete 4" CB', cantidad: 1.0, precioManual: 120000.0 }, { descripcion: 'Mecanizado Propelas CB3600', cantidad: 1.0, precioManual: 1000000.0 }, { descripcion: 'Doblado Propelas CB3600', cantidad: 1.0, precioManual: 310000.0 }, { descripcion: 'SandBlasting CB3600', cantidad: 1.0, precioManual: 360000.0 } ] },
    { id: 216, categoria: 'PROPELAS', codigo: 'P5-TKC', descripcion: 'Propela Bipala 3600 mm eje 8" con Casquete 304SS', precio: 4260000.0, bom: [ { descripcion: 'Material Propelas CB3600 304SS', cantidad: 1.0, precioManual: 1900000.0 }, { descripcion: 'CASQUETE 8" CB 304SS', cantidad: 1.0, precioManual: 380000.0 }, { descripcion: 'Doblado casquete CB3600', cantidad: 1.0, precioManual: 310000.0 }, { descripcion: 'Mecanizado Propelas CB3600', cantidad: 1.0, precioManual: 1000000.0 }, { descripcion: 'Doblado Propelas CB3600', cantidad: 1.0, precioManual: 310000.0 }, { descripcion: 'SandBlasting CB3600', cantidad: 1.0, precioManual: 360000.0 } ] },
    { id: 217, categoria: 'PROPELAS', codigo: 'P5-TKCS', descripcion: 'Propela Bipala 3600 mm eje 8" con Casquete 316SS', precio: 4326000.0, bom: [ { descripcion: 'Material Propelas CB3600 316SS', cantidad: 1.0, precioManual: 1950000.0 }, { descripcion: 'CASQUETE 8" CB 316SS', cantidad: 1.0, precioManual: 456000.0 }, { descripcion: 'Doblado casquete CB3600', cantidad: 1.0, precioManual: 250000.0 }, { descripcion: 'Mecanizado Propelas CB3600', cantidad: 1.0, precioManual: 1000000.0 }, { descripcion: 'Doblado Propelas CB3600', cantidad: 1.0, precioManual: 310000.0 }, { descripcion: 'SandBlasting CB3600', cantidad: 1.0, precioManual: 360000.0 } ] },
    { id: 218, categoria: 'PROPELAS', codigo: 'P5-UGC', descripcion: 'Propela Bipala 2500 mm eje 3" con Casquete 304SS', precio: 2920000.0, bom: [ { descripcion: 'Material Propelas CB2500 304SS', cantidad: 1.0, precioManual: 1250000.0 }, { descripcion: 'CASQUETE 3" CB 304SS', cantidad: 1.0, precioManual: 230000.0 }, { descripcion: 'Doblado casquete CB2500', cantidad: 1.0, precioManual: 210000.0 }, { descripcion: 'Mecanizado Propelas CB2500', cantidad: 1.0, precioManual: 760000.0 }, { descripcion: 'Doblado Propelas CB2500', cantidad: 1.0, precioManual: 220000.0 }, { descripcion: 'SandBlasting CB2500', cantidad: 1.0, precioManual: 250000.0 } ] },
    { id: 219, categoria: 'PROPELAS', codigo: 'P5-UGCS', descripcion: 'Propela Bipala 2500 mm eje 3" con Casquete 316SS', precio: 3341000.0, bom: [ { descripcion: 'Material Propelas CB2500 316SS', cantidad: 1.0, precioManual: 1625000.0 }, { descripcion: 'CASQUETE 3" CB 316SS', cantidad: 1.0, precioManual: 276000.0 }, { descripcion: 'Doblado casquete CB2500', cantidad: 1.0, precioManual: 210000.0 }, { descripcion: 'Mecanizado Propelas CB2500', cantidad: 1.0, precioManual: 760000.0 }, { descripcion: 'Doblado Propelas CB2500', cantidad: 1.0, precioManual: 220000.0 }, { descripcion: 'SandBlasting CB2500', cantidad: 1.0, precioManual: 250000.0 } ] },
    { id: 220, categoria: 'PROPELAS', codigo: 'P5-UIC', descripcion: 'Propela Bipala 2500 mm eje 4" con Casquete 304SS', precio: 2970000.0, bom: [ { descripcion: 'Material Propelas CB2500 304SS', cantidad: 1.0, precioManual: 1250000.0 }, { descripcion: 'CASQUETE 4" CB 304SS', cantidad: 1.0, precioManual: 280000.0 }, { descripcion: 'Doblado casquete CB2500', cantidad: 1.0, precioManual: 210000.0 }, { descripcion: 'Mecanizado Propelas CB2500', cantidad: 1.0, precioManual: 760000.0 }, { descripcion: 'Doblado Propelas CB2500', cantidad: 1.0, precioManual: 220000.0 }, { descripcion: 'SandBlasting CB2500', cantidad: 1.0, precioManual: 250000.0 } ] },
    { id: 221, categoria: 'PROPELAS', codigo: 'P5-UJC', descripcion: 'Propela Bipala 2500 mm eje 6" con Casquete 304SS', precio: 3050000.0, bom: [ { descripcion: 'Material Propelas CB2500 304SS', cantidad: 1.0, precioManual: 1250000.0 }, { descripcion: 'CASQUETE 6" CB 304SS', cantidad: 1.0, precioManual: 350000.0 }, { descripcion: 'Doblado casquete CB2500', cantidad: 1.0, precioManual: 220000.0 }, { descripcion: 'Mecanizado Propelas CB2500', cantidad: 1.0, precioManual: 760000.0 }, { descripcion: 'Doblado Propelas CB2500', cantidad: 1.0, precioManual: 220000.0 }, { descripcion: 'SandBlasting CB2500', cantidad: 1.0, precioManual: 250000.0 } ] },
    { id: 222, categoria: 'PROPELAS', codigo: 'P5-UJCS', descripcion: 'Propela Bipala 2500 mm eje 6" con Casquete 316SS', precio: 3445000.0, bom: [ { descripcion: 'Material Propelas CB2500 316SS', cantidad: 1.0, precioManual: 1625000.0 }, { descripcion: 'CASQUETE 6" CB 316SS', cantidad: 1.0, precioManual: 420000.0 }, { descripcion: 'Doblado casquete CB 6"', cantidad: 1.0, precioManual: 170000.0 }, { descripcion: 'Mecanizado Propelas CB2500', cantidad: 1.0, precioManual: 760000.0 }, { descripcion: 'Doblado Propelas CB2500', cantidad: 1.0, precioManual: 220000.0 }, { descripcion: 'SandBlasting CB2500', cantidad: 1.0, precioManual: 250000.0 } ] },
    { id: 223, categoria: 'PROPELAS', codigo: 'P5-UKCS', descripcion: 'Propela Bipala 2500 mm eje 8" con Casquete 316SS', precio: 3521000.0, bom: [ { descripcion: 'Material Propelas CB2500 316SS', cantidad: 1.0, precioManual: 1625000.0 }, { descripcion: 'CASQUETE 8" CB 316SS', cantidad: 1.0, precioManual: 456000.0 }, { descripcion: 'Doblado casquete CB2500', cantidad: 1.0, precioManual: 210000.0 }, { descripcion: 'Mecanizado Propelas CB2500', cantidad: 1.0, precioManual: 760000.0 }, { descripcion: 'Doblado Propelas CB2500', cantidad: 1.0, precioManual: 220000.0 }, { descripcion: 'SandBlasting CB2500', cantidad: 1.0, precioManual: 250000.0 } ] },
    { id: 224, categoria: 'PROPELAS', codigo: 'P5-VGC', descripcion: 'Propela Bipala 3000 mm eje 3" con Casquete 304SS', precio: 3690000.0, bom: [ { descripcion: 'Material Propelas CB3000 304SS', cantidad: 1.0, precioManual: 1900000.0 }, { descripcion: 'CASQUETE 3" CB 304SS', cantidad: 1.0, precioManual: 230000.0 }, { descripcion: 'Doblado casquete CB3000', cantidad: 1.0, precioManual: 120000.0 }, { descripcion: 'Mecanizado Propelas CB3000', cantidad: 1.0, precioManual: 880000.0 }, { descripcion: 'Doblado Propelas CB3000', cantidad: 1.0, precioManual: 260000.0 }, { descripcion: 'SandBlasting CB3000', cantidad: 1.0, precioManual: 300000.0 } ] },
    { id: 225, categoria: 'PROPELAS', codigo: 'P5-VIC', descripcion: 'Propela Bipala 3000 mm eje 4" con Casquete 304SS', precio: 3430000.0, bom: [ { descripcion: 'Material Propelas CB3000 304SS', cantidad: 1.0, precioManual: 1500000.0 }, { descripcion: 'CASQUETE 4" CB 304SS', cantidad: 1.0, precioManual: 280000.0 }, { descripcion: 'Doblado casquete CB3000', cantidad: 1.0, precioManual: 210000.0 }, { descripcion: 'Mecanizado Propelas CB3000', cantidad: 1.0, precioManual: 880000.0 }, { descripcion: 'Doblado Propelas CB3000', cantidad: 1.0, precioManual: 260000.0 }, { descripcion: 'SandBlasting CB3000', cantidad: 1.0, precioManual: 300000.0 } ] },
    { id: 226, categoria: 'PROPELAS', codigo: 'P5-VICS', descripcion: 'Propela Bipala 3000 mm eje 4" con Casquete 316SS', precio: 3846000.0, bom: [ { descripcion: 'Material Propelas CB3000 316SS', cantidad: 1.0, precioManual: 1950000.0 }, { descripcion: 'CASQUETE 4" CB 316SS', cantidad: 1.0, precioManual: 336000.0 }, { descripcion: 'Doblado casquete CB 4"', cantidad: 1.0, precioManual: 120000.0 }, { descripcion: 'Mecanizado Propelas CB3000', cantidad: 1.0, precioManual: 880000.0 }, { descripcion: 'Doblado Propelas CB3000', cantidad: 1.0, precioManual: 260000.0 }, { descripcion: 'SandBlasting CB3000', cantidad: 1.0, precioManual: 300000.0 } ] },
    { id: 227, categoria: 'PROPELAS', codigo: 'P5-VJC', descripcion: 'Propela Bipala 3000 mm eje 6" con Casquete 304SS', precio: 3500000.0, bom: [ { descripcion: 'Material Propelas CB3000 304SS', cantidad: 1.0, precioManual: 1500000.0 }, { descripcion: 'CASQUETE 6" CB 304SS', cantidad: 1.0, precioManual: 350000.0 }, { descripcion: 'Doblado casquete CB3000', cantidad: 1.0, precioManual: 210000.0 }, { descripcion: 'Mecanizado Propelas CB3000', cantidad: 1.0, precioManual: 880000.0 }, { descripcion: 'Doblado Propelas CB3000', cantidad: 1.0, precioManual: 260000.0 }, { descripcion: 'SandBlasting CB3000', cantidad: 1.0, precioManual: 300000.0 } ] },
    { id: 228, categoria: 'PROPELAS', codigo: 'P5-VJCS', descripcion: 'Propela Bipala 3000 mm eje 6" con Casquete 316SS', precio: 3980000.0, bom: [ { descripcion: 'Material Propelas CB3000 316SS', cantidad: 1.0, precioManual: 1950000.0 }, { descripcion: 'CASQUETE 6" CB 316SS', cantidad: 1.0, precioManual: 420000.0 }, { descripcion: 'Doblado casquete CB3000', cantidad: 1.0, precioManual: 170000.0 }, { descripcion: 'Mecanizado Propelas CB3000', cantidad: 1.0, precioManual: 880000.0 }, { descripcion: 'Doblado Propelas CB3000', cantidad: 1.0, precioManual: 260000.0 }, { descripcion: 'SandBlasting CB3000', cantidad: 1.0, precioManual: 300000.0 } ] },
    { id: 229, categoria: 'PROPELAS', codigo: 'P5-VKCS', descripcion: 'Propela Bipala 3000 mm eje 8" con Casquete 316SS', precio: 4056000.0, bom: [ { descripcion: 'Material Propelas CB3000 316SS', cantidad: 1.0, precioManual: 1950000.0 }, { descripcion: 'CASQUETE 8" CB 316SS', cantidad: 1.0, precioManual: 456000.0 }, { descripcion: 'Doblado casquete CB3000', cantidad: 1.0, precioManual: 210000.0 }, { descripcion: 'Mecanizado Propelas CB3000', cantidad: 1.0, precioManual: 880000.0 }, { descripcion: 'Doblado Propelas CB3000', cantidad: 1.0, precioManual: 260000.0 }, { descripcion: 'SandBlasting CB3000', cantidad: 1.0, precioManual: 300000.0 } ] },
    { id: 230, categoria: 'PROPELAS', codigo: 'P0-EBM', descripcion: 'Propela GCE 400 mm eje 1 " con Manzana 304SS', precio: 576250.0, bom: [ { descripcion: 'Material Propelas GCE400 304SS', cantidad: 1.0, precioManual: 100000.0 }, { descripcion: 'Barra de 1 1/2" * 0,15 m 304SS', cantidad: 0.15, precioManual: 87000.0 }, { descripcion: 'Maquinado de manzana de 1 1/2"', cantidad: 1.0, precioManual: 178200.0 }, { descripcion: 'Mecanizado Propelas GCE400', cantidad: 1.0, precioManual: 240000.0 }, { descripcion: 'SandBlasting GCE400', cantidad: 1.0, precioManual: 45000.0 } ] },
    { id: 231, categoria: 'PROPELAS', codigo: 'P0-EBMS', descripcion: 'Propela GCE 400 mm eje 1 " con Manzana 316SS', precio: 614200.0, bom: [ { descripcion: 'Material Propelas GCE400 316SS', cantidad: 1.0, precioManual: 130000.0 }, { descripcion: 'Barra de 1 1/2" * 0,15 m 316SS', cantidad: 0.15, precioManual: 140000.0 }, { descripcion: 'Maquinado de manzana de 1 1/2"', cantidad: 1.0, precioManual: 178200.0 }, { descripcion: 'Mecanizado Propelas GCE400', cantidad: 1.0, precioManual: 240000.0 }, { descripcion: 'SandBlasting GCE400', cantidad: 1.0, precioManual: 45000.0 } ] },
    { id: 232, categoria: 'PROPELAS', codigo: 'P0-ECM', descripcion: 'Propela GCE 400 mm eje 1 1/4" con Manzana 304SS', precio: 608100.0, bom: [ { descripcion: 'Material Propelas GCE400 304SS', cantidad: 1.0, precioManual: 100000.0 }, { descripcion: 'Barra de 2" * 0,15 m 304SS', cantidad: 0.15, precioManual: 154000.0 }, { descripcion: 'Maquinado de manzana de 2"', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'Mecanizado Propelas GCE400', cantidad: 1.0, precioManual: 240000.0 }, { descripcion: 'SandBlasting GCE400', cantidad: 1.0, precioManual: 45000.0 } ] },
    { id: 233, categoria: 'PROPELAS', codigo: 'P0-ECMS', descripcion: 'Propela GCE 400 mm eje 1 1/4" con Manzana 316SS', precio: 651000.0, bom: [ { descripcion: 'Material Propelas GCE400 316SS', cantidad: 1.0, precioManual: 130000.0 }, { descripcion: 'Barra de 2" * 0,15 m 316SS', cantidad: 0.15, precioManual: 240000.0 }, { descripcion: 'Maquinado de manzana de 2"', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'Mecanizado Propelas GCE400', cantidad: 1.0, precioManual: 240000.0 }, { descripcion: 'SandBlasting GCE400', cantidad: 1.0, precioManual: 45000.0 } ] },
    { id: 234, categoria: 'PROPELAS', codigo: 'P0-EDM', descripcion: 'Propela GCE 400 mm eje 1 1/2" con Manzana 304SS', precio: 608100.0, bom: [ { descripcion: 'Material Propelas GCE400 304SS', cantidad: 1.0, precioManual: 100000.0 }, { descripcion: 'Barra de 2" * 0,15 m 304SS', cantidad: 0.15, precioManual: 154000.0 }, { descripcion: 'Maquinado de manzana de 2"', cantidad: 1.0, precioManual: 200000.0 }, { descripcion: 'Mecanizado Propelas GCE400', cantidad: 1.0, precioManual: 240000.0 }, { descripcion: 'SandBlasting GCE400', cantidad: 1.0, precioManual: 45000.0 } ] },
    { id: 235, categoria: 'ACOPLE_DIRECTO', codigo: 'AD-014-025', descripcion: 'Acople directo EJE AG 1 " EJE MR 14 mm 304SS', precio: 197400.0, bom: [ { descripcion: 'Barra 1 1/2" * 200 mm 304SS', cantidad: 0.2, precioManual: 87000.0 }, { descripcion: 'Mecanizado Acople Directo 1 1/2 "', cantidad: 1.0, precioManual: 180000.0 } ] },
    { id: 236, categoria: 'ACOPLE_DIRECTO', codigo: 'AD-014-025-S', descripcion: 'Acople directo EJE AG 1 " EJE MR 14 mm 316SS', precio: 208000.0, bom: [ { descripcion: 'Barra 1 1/2" * 200 mm 316SS', cantidad: 0.2, precioManual: 140000.0 }, { descripcion: 'Mecanizado Acople Directo 1 "', cantidad: 1.0, precioManual: 180000.0 } ] },
    { id: 237, categoria: 'ACOPLE_DIRECTO', codigo: 'AD-014-032', descripcion: 'Acople directo EJE AG 1 1/4" EJE MR 14 mm 304SS', precio: 210800.0, bom: [ { descripcion: 'Barra 2" * 200 mm 304SS', cantidad: 0.2, precioManual: 154000.0 }, { descripcion: 'Mecanizado Acople Directo 1 1/4"', cantidad: 1.0, precioManual: 180000.0 } ] },
    { id: 238, categoria: 'ACOPLE_DIRECTO', codigo: 'AD-018-025', descripcion: 'Acople directo EJE AG 1 " EJE MR 18 mm 304SS', precio: 197400.0, bom: [ { descripcion: 'Barra 1 1/2" * 200 mm 304SS', cantidad: 0.2, precioManual: 87000.0 }, { descripcion: 'Mecanizado Acople Directo 1 "', cantidad: 1.0, precioManual: 180000.0 } ] },
    { id: 239, categoria: 'ACOPLE_DIRECTO', codigo: 'AD-018-025-S', descripcion: 'Acople directo EJE AG 1 " EJE MR 18 mm 316SS', precio: 208000.0, bom: [ { descripcion: 'Barra 1 1/2" * 200 mm 316SS', cantidad: 0.2, precioManual: 140000.0 }, { descripcion: 'Mecanizado Acople Directo 1 "', cantidad: 1.0, precioManual: 180000.0 } ] },
    { id: 240, categoria: 'ACOPLE_DIRECTO', codigo: 'AD-018-032', descripcion: 'Acople directo EJE AG 1 1/4" EJE MR 18 mm 304SS', precio: 232800.0, bom: [ { descripcion: 'Barra 2" * 200 mm 304SS', cantidad: 0.2, precioManual: 154000.0 }, { descripcion: 'Mecanizado Acople Directo 2"', cantidad: 1.0, precioManual: 202000.0 } ] },
    { id: 241, categoria: 'ACOPLE_DIRECTO', codigo: 'AD-018-032-S', descripcion: 'Acople directo EJE AG 1 1/4" EJE MR 18 mm 316SS', precio: 250000.0, bom: [ { descripcion: 'Barra 2" * 200 mm 316SS', cantidad: 0.2, precioManual: 240000.0 }, { descripcion: 'Mecanizado Acople Directo 2"', cantidad: 1.0, precioManual: 202000.0 } ] },
    { id: 242, categoria: 'ACOPLE_DIRECTO', codigo: 'AD-018-038', descripcion: 'Acople directo EJE AG 1 1/2" EJE MR 18 mm 304SS', precio: 232800.0, bom: [ { descripcion: 'Barra 2" * 200 mm 304SS', cantidad: 0.2, precioManual: 154000.0 }, { descripcion: 'Mecanizado Acople Directo 2 "', cantidad: 1.0, precioManual: 202000.0 } ] },
    { id: 243, categoria: 'ACOPLE_DIRECTO', codigo: 'AD-020-025', descripcion: 'Acople directo EJE AG 1 " EJE MR 20 mm 304SS', precio: 197400.0, bom: [ { descripcion: 'Barra 1 1/2" * 200 mm 304SS', cantidad: 0.2, precioManual: 87000.0 }, { descripcion: 'Mecanizado Acople Directo 1 "', cantidad: 1.0, precioManual: 180000.0 } ] },
    { id: 244, categoria: 'ACOPLE_DIRECTO', codigo: 'AD-020-025-S', descripcion: 'Acople directo EJE AG 1" EJE MR 20 mm 316SS', precio: 208000.0, bom: [ { descripcion: 'Barra 1 1/2" * 200 mm 316SS', cantidad: 0.2, precioManual: 140000.0 }, { descripcion: 'Mecanizado Acople Directo 1 "', cantidad: 1.0, precioManual: 180000.0 } ] },
    { id: 245, categoria: 'ACOPLE_DIRECTO', codigo: 'AD-020-032', descripcion: 'Acople directo EJE AG 1 1/4" EJE MR 20 mm 304SS', precio: 232800.0, bom: [ { descripcion: 'Barra 2" * 200 mm 304SS', cantidad: 0.2, precioManual: 154000.0 }, { descripcion: 'Mecanizado Acople Directo 2"', cantidad: 1.0, precioManual: 202000.0 } ] },
    { id: 246, categoria: 'ACOPLE_DIRECTO', codigo: 'AD-020-032-S', descripcion: 'Acople directo EJE AG 1 1/4" EJE MR 20 mm 316SS', precio: 250000.0, bom: [ { descripcion: 'Barra 2" * 200 mm 316 SS', cantidad: 0.2, precioManual: 240000.0 }, { descripcion: 'Mecanizado Acople Directo 2', cantidad: 1.0, precioManual: 202000.0 } ] },
    { id: 247, categoria: 'ACOPLE_DIRECTO', codigo: 'AD-020-038', descripcion: 'Acople directo EJE AG 1 1/2" EJE MR 20 mm 304SS', precio: 225100.0, bom: [ { descripcion: 'Barra 2" * 112 mm 304SS', cantidad: 0.15, precioManual: 154000.0 }, { descripcion: 'Mecanizado Acople Directo 2"', cantidad: 1.0, precioManual: 202000.0 } ] },
    { id: 248, categoria: 'ACOPLE_DIRECTO', codigo: 'AD-025-025', descripcion: 'Acople directo EJE AG 1" EJE MR 25 mm 304SS', precio: 197400.0, bom: [ { descripcion: 'Barra 1 1/2" * 200 mm 304SS', cantidad: 0.2, precioManual: 87000.0 }, { descripcion: 'Mecanizado Acople Directo 1 "', cantidad: 1.0, precioManual: 180000.0 } ] },
    { id: 249, categoria: 'ACOPLE_DIRECTO', codigo: 'AD-025-032', descripcion: 'Acople directo EJE AG 1 1/4" EJE MR 25 mm 304SS', precio: 232800.0, bom: [ { descripcion: 'Barra 2" * 200 mm 304SS', cantidad: 0.2, precioManual: 154000.0 }, { descripcion: 'Mecanizado Acople Directo 2"', cantidad: 1.0, precioManual: 202000.0 } ] },
    { id: 250, categoria: 'ACOPLE_DIRECTO', codigo: 'AD-025-038', descripcion: 'Acople directo EJE AG 1 1/2" EJE MR 25 mm 304SS', precio: 232800.0, bom: [ { descripcion: 'Barra 2" * 200 mm 304SS', cantidad: 0.2, precioManual: 154000.0 }, { descripcion: 'Mecanizado Acople Directo 2"', cantidad: 1.0, precioManual: 202000.0 } ] },
    { id: 251, categoria: 'ACOPLE_DIRECTO', codigo: 'AD-025-038-S', descripcion: 'Acole directo EJE AG 1 1/2" EJE MR 25 mm 316SS', precio: 250000.0, bom: [ { descripcion: 'Barra 2" * 200 mm 316SS', cantidad: 0.2, precioManual: 240000.0 }, { descripcion: 'Mecanizado Acople Directo 2"', cantidad: 1.0, precioManual: 202000.0 } ] },
    { id: 252, categoria: 'ACOPLE_DIRECTO', codigo: 'AD-025-050', descripcion: 'Acople directo EJE AG 2 " EJE MR 25 mm 304SS', precio: 358200.0, bom: [ { descripcion: 'Barra 3" * 200 mm 304SS', cantidad: 0.2, precioManual: 461000.0 }, { descripcion: 'Mecanizado Acople Directo 3"', cantidad: 1.0, precioManual: 266000.0 } ] },
    { id: 253, categoria: 'ACOPLE_DIRECTO', codigo: 'AD-030-032', descripcion: 'Acople directo EJE AG 1 1/4" EJE MR 30 mm 304SS', precio: 358200.0, bom: [ { descripcion: 'Barra 3" * 200 mm 304SS', cantidad: 0.2, precioManual: 461000.0 }, { descripcion: 'Mecanizado Acople Directo 3"', cantidad: 1.0, precioManual: 266000.0 } ] },
    { id: 254, categoria: 'ACOPLE_DIRECTO', codigo: 'AD-030-032-S', descripcion: 'Acople directo EJE AG 1 1/4" EJE MR 30 mm 316SS', precio: 342200.0, bom: [ { descripcion: 'Barra 3" * 200 mm 316SS', cantidad: 0.2, precioManual: 461000.0 }, { descripcion: 'Mecanizado Acople Directo 2"', cantidad: 1.0, precioManual: 250000.0 } ] },
    { id: 255, categoria: 'ACOPLE_DIRECTO', codigo: 'AD-030-038', descripcion: 'Acople directo EJE AG 1 1/2" EJE MR 30 mm 304SS', precio: 232800.0, bom: [ { descripcion: 'Barra 2" * 200 mm 304SS', cantidad: 0.2, precioManual: 154000.0 }, { descripcion: 'Mecanizado Acople Directo 2"', cantidad: 1.0, precioManual: 202000.0 } ] },
    { id: 256, categoria: 'ACOPLE_DIRECTO', codigo: 'AD-030-038-S', descripcion: 'Acople directo EJE AG 1 1/2" EJE MR 30 mm 316SS', precio: 250000.0, bom: [ { descripcion: 'Barra 2" * 200 mm 316SS', cantidad: 0.2, precioManual: 240000.0 }, { descripcion: 'Mecanizado Acople Directo 2"', cantidad: 1.0, precioManual: 202000.0 } ] },
    { id: 257, categoria: 'ACOPLE_DIRECTO', codigo: 'AD-030-050', descripcion: 'Acople directo EJE AG 2" EJE MR 30 mm 304SS', precio: 358200.0, bom: [ { descripcion: 'Barra 3" * 200 mm 304SS', cantidad: 0.2, precioManual: 461000.0 }, { descripcion: 'Mecanizado Acople Directo 3"', cantidad: 1.0, precioManual: 266000.0 } ] },
    { id: 258, categoria: 'ACOPLE_DIRECTO', codigo: 'AD-035-038', descripcion: 'Acople directo EJE AG 1 1/2" EJE MR 35 mm 304SS', precio: 232800.0, bom: [ { descripcion: 'Barra 2" * 200 mm 304SS', cantidad: 0.2, precioManual: 154000.0 }, { descripcion: 'Mecanizado Acople Directo 2"', cantidad: 1.0, precioManual: 202000.0 } ] },
    { id: 259, categoria: 'ACOPLE_DIRECTO', codigo: 'AD-035-050', descripcion: 'Acople directo EJE AG 2 " EJE MR 35 mm 304SS', precio: 358200.0, bom: [ { descripcion: 'Barra 3" * 200 mm 304SS', cantidad: 0.2, precioManual: 461000.0 }, { descripcion: 'Mecanizado Acople Directo 3 "', cantidad: 1.0, precioManual: 266000.0 } ] },
    { id: 260, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-1.25-20', descripcion: 'Acople bridado EJE AG 1 1/4" EJE MR 20 mm 304SS', precio: 306940.0, bom: [ { descripcion: 'Brida ciega de 1,25" 304SS', cantidad: 1.0, precioManual: 60000.0 }, { descripcion: 'Barra 2 " * 110 mm 304SS', cantidad: 0.11, precioManual: 154000.0 }, { descripcion: 'Mecanizado acople bridado 1.25"', cantidad: 1.0, precioManual: 230000.0 } ] },
    { id: 261, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-1.5-20', descripcion: 'Acople bridado EJE AG 1 1/2" EJE MR 20 mm 304SS', precio: 311940.0, bom: [ { descripcion: 'Brida ciega de 1,5" 304SS', cantidad: 1.0, precioManual: 65000.0 }, { descripcion: 'Barra 2 " * 110 mm 304SS', cantidad: 0.11, precioManual: 154000.0 }, { descripcion: 'Mecanizado acople bridado 1.5"', cantidad: 1.0, precioManual: 230000.0 } ] },
    { id: 262, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-1.5-25', descripcion: 'Acople bridado EJE AG 1 1/2" EJE MR 25 mm 304SS', precio: 311940.0, bom: [ { descripcion: 'Brida ciega de 1,5" 304SS', cantidad: 1.0, precioManual: 65000.0 }, { descripcion: 'Barra 2 " * 110 mm 304SS', cantidad: 0.11, precioManual: 154000.0 }, { descripcion: 'Mecanizado acople bridado 1.5"', cantidad: 1.0, precioManual: 230000.0 } ] },
    { id: 263, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-1.5-25-S', descripcion: 'Acople bridado EJE AG 1 1/2" EJE MR 25 mm 316SS', precio: 336400.0, bom: [ { descripcion: 'Brida ciega de 1,5" 316SS', cantidad: 1.0, precioManual: 80000.0 }, { descripcion: 'Barra 2 " * 110 mm 316SS', cantidad: 0.11, precioManual: 240000.0 }, { descripcion: 'Mecanizado acople bridado 1.5"', cantidad: 1.0, precioManual: 230000.0 } ] },
    { id: 264, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-1.5-30', descripcion: 'Acople bridado EJE AG 1 1/2" EJE MR 30 mm 304SS', precio: 311940.0, bom: [ { descripcion: 'Brida ciega de 1,5" 304SS', cantidad: 1.0, precioManual: 65000.0 }, { descripcion: 'Barra 2 " * 110 mm 304SS', cantidad: 0.11, precioManual: 154000.0 }, { descripcion: 'Mecanizado acople bridado 1.5"', cantidad: 1.0, precioManual: 230000.0 } ] },
    { id: 265, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-1.5-35', descripcion: 'Acople bridado EJE AG 1 1/2" EJE MR 35 mm 304SS', precio: 311940.0, bom: [ { descripcion: 'Brida ciega de 1,5" 304SS', cantidad: 1.0, precioManual: 65000.0 }, { descripcion: 'Barra 2 " * 110 mm 304SS', cantidad: 0.11, precioManual: 154000.0 }, { descripcion: 'Mecanizado acople bridado 1.5"', cantidad: 1.0, precioManual: 230000.0 } ] },
    { id: 266, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-2-20', descripcion: 'Acople bridado EJE AG 2" EJE MR 20 mm 304SS', precio: 303375.0, bom: [ { descripcion: 'Brida ciega de 2" 304SS', cantidad: 1.0, precioManual: 80000.0 }, { descripcion: 'Barra 2 1/2" * 95 mm 304SS', cantidad: 0.095, precioManual: 225000.0 }, { descripcion: 'Mecanizado acople bridado 2"', cantidad: 1.0, precioManual: 202000.0 } ] },
    { id: 267, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-2-25', descripcion: 'Acople bridado EJE AG 2" EJE MR 25 mm 304SS', precio: 348000.0, bom: [ { descripcion: 'Brida ciega de 2" 304SS', cantidad: 1.0, precioManual: 80000.0 }, { descripcion: 'Barra 2 1/2" * 80 mm 304SS', cantidad: 0.08, precioManual: 225000.0 }, { descripcion: 'Mecanizado acople bridado 2"', cantidad: 1.0, precioManual: 250000.0 } ] },
    { id: 268, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-2-25-S', descripcion: 'Acople bridado EJE AG 2" EJE MR 25 mm 316SS', precio: 395760.0, bom: [ { descripcion: 'Brida ciega de 2" 316SS', cantidad: 1.0, precioManual: 120000.0 }, { descripcion: 'Barra 2 1/2" * 80 mm 316SS', cantidad: 0.08, precioManual: 322000.0 }, { descripcion: 'Mecanizado acople bridado 2"', cantidad: 1.0, precioManual: 250000.0 } ] },
    { id: 269, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-2-30', descripcion: 'Acople bridado EJE AG 2" EJE MR 30 mm 304SS', precio: 340400.0, bom: [ { descripcion: 'Brida ciega de 2" 304SS', cantidad: 1.0, precioManual: 75000.0 }, { descripcion: 'Barra 2 " * 92 mm 304SS', cantidad: 0.1, precioManual: 154000.0 }, { descripcion: 'Mecanizado acople bridado 2"', cantidad: 1.0, precioManual: 250000.0 } ] },
    { id: 270, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-2-30-S', descripcion: 'Acople bridado EJE AG 2" EJE MR 30 mm 316SS', precio: 394000.0, bom: [ { descripcion: 'Brida ciega de 2" 316SS', cantidad: 1.0, precioManual: 120000.0 }, { descripcion: 'Barra 2 " * 92 mm 316SS', cantidad: 0.1, precioManual: 240000.0 }, { descripcion: 'Mecanizado acople bridado 2"', cantidad: 1.0, precioManual: 250000.0 } ] },
    { id: 271, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-2-35', descripcion: 'Acople bridado EJE AG 2" EJE MR 35 mm 304SS', precio: 357000.0, bom: [ { descripcion: 'Brida ciega de 2" 304SS', cantidad: 1.0, precioManual: 80000.0 }, { descripcion: 'Barra 2 1/2" * 120 mm 304SS', cantidad: 0.12, precioManual: 225000.0 }, { descripcion: 'Mecanizado acople bridado 2"', cantidad: 1.0, precioManual: 250000.0 } ] },
    { id: 272, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-2-35-S', descripcion: 'Acople bridado EJE AG 2" EJE MR 35 mm 316SS', precio: 408640.0, bom: [ { descripcion: 'Brida ciega de 2" 316SS', cantidad: 1.0, precioManual: 120000.0 }, { descripcion: 'Barra 2 1/2" * 120 mm 316SS', cantidad: 0.12, precioManual: 322000.0 }, { descripcion: 'Mecanizado acople bridado 2"', cantidad: 1.0, precioManual: 250000.0 } ] },
    { id: 273, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-2-40', descripcion: 'Acople bridado EJE AG 2" EJE MR 40 mm 304SS', precio: 357000.0, bom: [ { descripcion: 'Brida ciega de 2" 304SS', cantidad: 1.0, precioManual: 80000.0 }, { descripcion: 'Barra 2" * 120 mm 304SS', cantidad: 0.12, precioManual: 225000.0 }, { descripcion: 'Mecanizado acople bridado 2"', cantidad: 1.0, precioManual: 250000.0 } ] },
    { id: 274, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-2.5-25', descripcion: 'Acople bridado EJE AG 2 1/2" EJE MR 25 mm 304SS', precio: 421490.0, bom: [ { descripcion: 'Brida ciega de 2,5" 304SS', cantidad: 1.0, precioManual: 80000.0 }, { descripcion: 'Barra 3 " * 90 mm 304SS', cantidad: 0.09, precioManual: 461000.0 }, { descripcion: 'Mecanizado acople bridado 2.5"', cantidad: 1.0, precioManual: 300000.0 } ] },
    { id: 275, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-2.5-30', descripcion: 'Acople bridado EJE AG 2 1/2" EJE MR 30 mm 304SS', precio: 458370.0, bom: [ { descripcion: 'Brida ciega de 2,5" 304SS', cantidad: 1.0, precioManual: 80000.0 }, { descripcion: 'Barra 3 " * 115 mm 304SS', cantidad: 0.17, precioManual: 461000.0 }, { descripcion: 'Mecanizado acople bridado 2.5"', cantidad: 1.0, precioManual: 300000.0 } ] },
    { id: 276, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-2.5-30-S', descripcion: 'Acople bridado EJE AG 2 1/2" EJE MR 30 mm 316SS', precio: 508370.0, bom: [ { descripcion: 'Brida ciega de 2,5" 316SS', cantidad: 1.0, precioManual: 130000.0 }, { descripcion: 'Barra 3 " * 115 mm 316SS', cantidad: 0.17, precioManual: 461000.0 }, { descripcion: 'Mecanizado acople bridado 2.5"', cantidad: 1.0, precioManual: 300000.0 } ] },
    { id: 277, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-2.5-35', descripcion: 'Acople bridado EJE AG 2 1/2" EJE MR 35 mm 304SS', precio: 458370.0, bom: [ { descripcion: 'Brida ciega de 2,5" 304SS', cantidad: 1.0, precioManual: 80000.0 }, { descripcion: 'Barra 3 " * 115 mm 304SS', cantidad: 0.17, precioManual: 461000.0 }, { descripcion: 'Mecanizado acople bridado 2.5"', cantidad: 1.0, precioManual: 300000.0 } ] },
    { id: 278, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-2.5-35-S', descripcion: 'Acople bridado EJE AG 2 1/2" EJE MR 35 mm 316SS', precio: 508370.0, bom: [ { descripcion: 'Brida ciega de 2,5" 316SS', cantidad: 1.0, precioManual: 130000.0 }, { descripcion: 'Barra 3 " * 115 mm 316SS', cantidad: 0.17, precioManual: 461000.0 }, { descripcion: 'Mecanizado acople bridado 2.5"', cantidad: 1.0, precioManual: 300000.0 } ] },
    { id: 279, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-2.5-40', descripcion: 'Acople bridado EJE AG 2 1/2" EJE MR 40 mm 304SS', precio: 430710.0, bom: [ { descripcion: 'Brida ciega de 2,5" 304SS', cantidad: 1.0, precioManual: 80000.0 }, { descripcion: 'Barra 3 " * 110 mm 304SS', cantidad: 0.11, precioManual: 461000.0 }, { descripcion: 'Mecanizado acople bridado 2.5"', cantidad: 1.0, precioManual: 300000.0 } ] },
    { id: 280, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-2.5-40-S', descripcion: 'Acople bridado EJE AG 2 1/2" EJE MR 40 mm 316SS', precio: 480710.0, bom: [ { descripcion: 'Brida ciega de 2,5" 316SS', cantidad: 1.0, precioManual: 130000.0 }, { descripcion: 'Barra 3 " * 110 mm 316SS', cantidad: 0.11, precioManual: 461000.0 }, { descripcion: 'Mecanizado acople bridado 2.5"', cantidad: 1.0, precioManual: 300000.0 } ] },
    { id: 281, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-2.5-50', descripcion: 'Acople bridado EJE AG 2 1/2" EJE MR 50 mm 304SS', precio: 449150.0, bom: [ { descripcion: 'Brida ciega de 2,5" 304SS', cantidad: 1.0, precioManual: 80000.0 }, { descripcion: 'Barra 3 " * 150 mm 304SS', cantidad: 0.15, precioManual: 461000.0 }, { descripcion: 'Mecanizado acople bridado 2.5"', cantidad: 1.0, precioManual: 300000.0 } ] },
    { id: 282, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-2.5-50-S', descripcion: 'Acople bridado EJE AG 2 1/2" EJE MR 50 mm 316SS', precio: 499150.0, bom: [ { descripcion: 'Brida ciega de 2,5" 316SS', cantidad: 1.0, precioManual: 130000.0 }, { descripcion: 'Barra 3 " * 150 mm 316SS', cantidad: 0.15, precioManual: 461000.0 }, { descripcion: 'Mecanizado acople bridado 2.5"', cantidad: 1.0, precioManual: 300000.0 } ] },
    { id: 283, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-3-25', descripcion: 'Acople bridado EJE AG 3" EJE MR 25 mm 304SS', precio: 571620.0, bom: [ { descripcion: 'Brida ciega de 3" 304SS', cantidad: 1.0, precioManual: 98250.0 }, { descripcion: 'Barra 3 " * 95 mm 304SS', cantidad: 0.17, precioManual: 461000.0 }, { descripcion: 'Mecanizado acople bridado 3"', cantidad: 1.0, precioManual: 395000.0 } ] },
    { id: 284, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-3-25-S', descripcion: 'Acople bridado EJE AG 3" EJE MR 25 mm 316SS', precio: 682370.0, bom: [ { descripcion: 'Brida ciega de 3" 316SS', cantidad: 1.0, precioManual: 209000.00000000003 }, { descripcion: 'Barra 3 " * 95 mm 316SS', cantidad: 0.17, precioManual: 461000.0 }, { descripcion: 'Mecanizado acople bridado 3"', cantidad: 1.0, precioManual: 395000.0 } ] },
    { id: 285, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-3-35', descripcion: 'Acople bridado EJE AG 3" EJE MR 35 mm 304SS', precio: 551370.0, bom: [ { descripcion: 'Brida ciega de 3" 304SS', cantidad: 1.0, precioManual: 78000.0 }, { descripcion: 'Barra 3 " * 115 mm 304SS', cantidad: 0.17, precioManual: 461000.0 }, { descripcion: 'Mecanizado acople bridado 3"', cantidad: 1.0, precioManual: 395000.0 } ] },
    { id: 286, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-3-35-S', descripcion: 'Acople bridado EJE AG 3" EJE MR 35 mm 316SS', precio: 659320.0, bom: [ { descripcion: 'Brida ciega de 3" 316SS', cantidad: 1.0, precioManual: 209000.00000000003 }, { descripcion: 'Barra 3 " * 115 mm 316SS', cantidad: 0.12, precioManual: 461000.0 }, { descripcion: 'Mecanizado acople bridado 3"', cantidad: 1.0, precioManual: 395000.0 } ] },
    { id: 287, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-3-40', descripcion: 'Acople bridado EJE AG 3" EJE MR 40 mm 304SS', precio: 546265.0, bom: [ { descripcion: 'Brida ciega de 3" 304SS', cantidad: 1.0, precioManual: 98250.0 }, { descripcion: 'Barra 3 " * 115 mm 304SS', cantidad: 0.115, precioManual: 461000.0 }, { descripcion: 'Mecanizado acople bridado 3"', cantidad: 1.0, precioManual: 395000.0 } ] },
    { id: 288, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-3-40-S', descripcion: 'Acople bridado EJE AG 3" EJE MR 40 mm 316SS', precio: 657015.0, bom: [ { descripcion: 'Brida ciega de 3" 316SS', cantidad: 1.0, precioManual: 209000.00000000003 }, { descripcion: 'Barra 3 " * 115 mm 316SS', cantidad: 0.115, precioManual: 461000.0 }, { descripcion: 'Mecanizado acople bridado 3"', cantidad: 1.0, precioManual: 395000.0 } ] },
    { id: 289, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-3-50', descripcion: 'Acople bridado EJE AG 3" EJE MR 50 mm 304SS', precio: 555485.0, bom: [ { descripcion: 'Brida ciega de 3" 304SS', cantidad: 1.0, precioManual: 98250.0 }, { descripcion: 'Barra 3 " * 135 mm 304SS', cantidad: 0.135, precioManual: 461000.0 }, { descripcion: 'Mecanizado acople bridado 3"', cantidad: 1.0, precioManual: 395000.0 } ] },
    { id: 290, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-3-50-S', descripcion: 'Acople bridado EJE AG 3" EJE MR 50 mm 316SS', precio: 668540.0, bom: [ { descripcion: 'Brida ciega de 3" 316SS', cantidad: 1.0, precioManual: 209000.00000000003 }, { descripcion: 'Barra 3 " * 140mm 316SS', cantidad: 0.14, precioManual: 461000.0 }, { descripcion: 'Mecanizado acople bridado 3"', cantidad: 1.0, precioManual: 395000.0 } ] },
    { id: 291, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-3-60', descripcion: 'Acople bridado EJE AG 3" EJE MR 60 mm 304SS', precio: 576230.0, bom: [ { descripcion: 'Brida ciega de 3" 304SS', cantidad: 1.0, precioManual: 98250.0 }, { descripcion: 'Barra 3 " * 180 mm 304SS', cantidad: 0.18, precioManual: 461000.0 }, { descripcion: 'Mecanizado acople bridado 3"', cantidad: 1.0, precioManual: 395000.0 } ] },
    { id: 292, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-3-70', descripcion: 'Acople bridado EJE AG 3" EJE MR 70 mm 304SS', precio: 590060.0, bom: [ { descripcion: 'Brida ciega de 3" 304SS', cantidad: 1.0, precioManual: 98250.0 }, { descripcion: 'Barra 3 " * 210 mm 304SS', cantidad: 0.21, precioManual: 461000.0 }, { descripcion: 'Mecanizado acople bridado 3"', cantidad: 1.0, precioManual: 395000.0 } ] },
    { id: 293, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-4-30', descripcion: 'Acople bridado EJE AG 4" EJE MR 30 mm 304SS', precio: 647320.0, bom: [ { descripcion: 'Brida ciega de 4" 304SS', cantidad: 1.0, precioManual: 148500.0 }, { descripcion: 'Barra 4 " * 140 mm 304SS', cantidad: 0.14, precioManual: 563000.0 }, { descripcion: 'Mecanizado acople bridado 4"', cantidad: 1.0, precioManual: 420000.0 } ] },
    { id: 294, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-4-35', descripcion: 'Acople bridado EJE AG 4" EJE MR 35 mm 304SS', precio: 669840.0, bom: [ { descripcion: 'Brida ciega de 4" 304SS', cantidad: 1.0, precioManual: 148500.0 }, { descripcion: 'Barra 4 " * 180 mm 304SS', cantidad: 0.18, precioManual: 563000.0 }, { descripcion: 'Mecanizado acople bridado 4"', cantidad: 1.0, precioManual: 420000.0 } ] },
    { id: 295, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-4-40', descripcion: 'Acople bridado EJE AG 4" EJE MR 40 mm 304SS', precio: 636060.0, bom: [ { descripcion: 'Brida ciega de 4" 304SS', cantidad: 1.0, precioManual: 148500.0 }, { descripcion: 'Barra 4 " * 120 mm 304SS', cantidad: 0.12, precioManual: 563000.0 }, { descripcion: 'Mecanizado acople bridado 4"', cantidad: 1.0, precioManual: 420000.0 } ] },
    { id: 296, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-4-40-S', descripcion: 'Acople bridado EJE AG 4" EJE MR 40 mm 316SS', precio: 832000.0, bom: [ { descripcion: 'Brida ciega de 4" 316SS', cantidad: 1.0, precioManual: 325600.0 }, { descripcion: 'Barra 4 " * 120 mm 316SS', cantidad: 0.12, precioManual: 720000.0 }, { descripcion: 'Mecanizado acople bridado 4"', cantidad: 1.0, precioManual: 420000.0 } ] },
    { id: 297, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-4-50', descripcion: 'Acople bridado EJE AG 4" EJE MR 50 mm 304SS', precio: 647320.0, bom: [ { descripcion: 'Brida ciega de 4" 304SS', cantidad: 1.0, precioManual: 148500.0 }, { descripcion: 'Barra 4 " * 140 mm 304SS', cantidad: 0.14, precioManual: 563000.0 }, { descripcion: 'Mecanizado acople bridado 4"', cantidad: 1.0, precioManual: 420000.0 } ] },
    { id: 298, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-4-50-S', descripcion: 'Acople bridado EJE AG 4" EJE MR 50 mm 316SS', precio: 846400.0, bom: [ { descripcion: 'Brida ciega de 4" 316SS', cantidad: 1.0, precioManual: 325600.0 }, { descripcion: 'Barra 4 " * 140 mm 316SS', cantidad: 0.14, precioManual: 720000.0 }, { descripcion: 'Mecanizado acople bridado 4"', cantidad: 1.0, precioManual: 420000.0 } ] },
    { id: 299, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-4-60', descripcion: 'Acople bridado EJE AG 4" EJE MR 60 mm 304SS', precio: 658580.0, bom: [ { descripcion: 'Brida ciega de 4" 304SS', cantidad: 1.0, precioManual: 148500.0 }, { descripcion: 'Barra 4 " * 160 mm 304SS', cantidad: 0.16, precioManual: 563000.0 }, { descripcion: 'Mecanizado acople bridado 4"', cantidad: 1.0, precioManual: 420000.0 } ] },
    { id: 300, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-4-60-S', descripcion: 'Acople bridado EJE AG 4" EJE MR 60 mm 316SS', precio: 868000.0, bom: [ { descripcion: 'Brida ciega de 4" 316SS', cantidad: 1.0, precioManual: 325600.0 }, { descripcion: 'Barra 4 " * 170 mm 316SS', cantidad: 0.17, precioManual: 720000.0 }, { descripcion: 'Mecanizado acople bridado 4"', cantidad: 1.0, precioManual: 420000.0 } ] },
    { id: 301, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-4-70', descripcion: 'Acople bridado EJE AG 4" EJE MR 70 mm 304SS', precio: 669840.0, bom: [ { descripcion: 'Brida ciega de 4" 304SS', cantidad: 1.0, precioManual: 148500.0 }, { descripcion: 'Barra 4 " * 180 mm 304SS', cantidad: 0.18, precioManual: 563000.0 }, { descripcion: 'Mecanizado acople bridado 4"', cantidad: 1.0, precioManual: 420000.0 } ] },
    { id: 302, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-6-50', descripcion: 'Acople bridado EJE AG 6" EJE MR 50 mm Acero 304SS', precio: 1795740.0, bom: [ { descripcion: 'Brida ciega de 6" 304SS', cantidad: 1.0, precioManual: 212000.0 }, { descripcion: 'Barra 6 " * 160 mm 304SS', cantidad: 0.22, precioManual: 1267000.0 }, { descripcion: 'Mecanizado acople bridado 6"', cantidad: 1.0, precioManual: 1305000.0 } ] },
    { id: 303, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-6-50-S', descripcion: 'Acople bridado EJE AG 6" EJE MR 50 mm Acero 316SS', precio: 2062680.0, bom: [ { descripcion: 'Brida ciega de 6" 316SS', cantidad: 1.0, precioManual: 330000.0 }, { descripcion: 'Barra 6 " * 160 mm 316SS', cantidad: 0.22, precioManual: 1944000.0 }, { descripcion: 'Mecanizado acople bridado 6"', cantidad: 1.0, precioManual: 1305000.0 } ] },
    { id: 304, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-6-60', descripcion: 'Acople bridado EJE AG 6" EJE MR 60 mm Acero 304SS', precio: 1795740.0, bom: [ { descripcion: 'Brida ciega de 6" 304SS', cantidad: 1.0, precioManual: 212000.0 }, { descripcion: 'Barra 6 " * 220 mm 304SS', cantidad: 0.22, precioManual: 1267000.0 }, { descripcion: 'Mecanizado acople bridado 6"', cantidad: 1.0, precioManual: 1305000.0 } ] },
    { id: 305, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-6-60-S', descripcion: 'Acople bridado EJE AG 6" EJE MR 60 mm Acero 316SS', precio: 2062680.0, bom: [ { descripcion: 'Brida ciega de 6" 316SS', cantidad: 1.0, precioManual: 330000.0 }, { descripcion: 'Barra 6 " * 220 mm 316SS', cantidad: 0.22, precioManual: 1944000.0 }, { descripcion: 'Mecanizado acople bridado 6"', cantidad: 1.0, precioManual: 1305000.0 } ] },
    { id: 306, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-6-60-R', descripcion: 'Acople bridado EJE AG 6" EJE MR 60 mm Acero al Carbono', precio: 1582890.0, bom: [ { descripcion: 'Brida ciega de 6" A36', cantidad: 1.0, precioManual: 62500.0 }, { descripcion: 'Barra 6 " * 170 mm A36', cantidad: 0.17, precioManual: 1267000.0 }, { descripcion: 'Mecanizado acople bridado 6"', cantidad: 1.0, precioManual: 1305000.0 } ] },
    { id: 307, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-6-70', descripcion: 'Acople bridado EJE AG 6" EJE MR 70 mm Acero 304SS', precio: 1833750.0, bom: [ { descripcion: 'Brida ciega de 6" 304SS', cantidad: 1.0, precioManual: 212000.0 }, { descripcion: 'Barra 6 " * 250 mm 304SS', cantidad: 0.25, precioManual: 1267000.0 }, { descripcion: 'Mecanizado acople bridado 6"', cantidad: 1.0, precioManual: 1305000.0 } ] },
    { id: 308, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-6-70-S', descripcion: 'Acople bridado EJE AG 6" EJE MR 70 mm Acero 316SS', precio: 2159880.0, bom: [ { descripcion: 'Brida ciega de 6" 316SS', cantidad: 1.0, precioManual: 330000.0 }, { descripcion: 'Barra 6 " * 270 mm 316SS', cantidad: 0.27, precioManual: 1944000.0 }, { descripcion: 'Mecanizado acople bridado 6"', cantidad: 1.0, precioManual: 1305000.0 } ] },
    { id: 309, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-6-90', descripcion: 'Acople bridado EJE AG 6" EJE MR 90 mm Acero 304SS', precio: 1897100.0, bom: [ { descripcion: 'Brida ciega de 6" 304SS', cantidad: 1.0, precioManual: 212000.0 }, { descripcion: 'Barra 6 " * 300 mm 304SS', cantidad: 0.3, precioManual: 1267000.0 }, { descripcion: 'Mecanizado acople bridado 6"', cantidad: 1.0, precioManual: 1305000.0 } ] },
    { id: 310, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-6-100', descripcion: 'Acople bridado EJE AG 6" EJE MR 100 mm Acero 304SS', precio: 2023800.0, bom: [ { descripcion: 'Brida ciega de 6" 304SS', cantidad: 1.0, precioManual: 212000.0 }, { descripcion: 'Barra 6 " * 250 mm 304SS', cantidad: 0.4, precioManual: 1267000.0 }, { descripcion: 'Mecanizado acople bridado 6"', cantidad: 1.0, precioManual: 1305000.0 } ] },
    { id: 311, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-8-70', descripcion: 'Acople bridado EJE AG 8" EJE MR 70 mm Acero 304SS', precio: 2518300.0, bom: [ { descripcion: 'Brida ciega de 8" 304SS', cantidad: 1.0, precioManual: 310000.0 }, { descripcion: 'Barra 8 " * 220 mm 304SS', cantidad: 0.22, precioManual: 2765000.0 }, { descripcion: 'Mecanizado acople bridado 8"', cantidad: 1.0, precioManual: 1600000.0 } ] },
    { id: 312, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-8-90-S', descripcion: 'Acople bridado EJE AG 8" EJE MR 90 mm 316SS', precio: 2978625.0, bom: [ { descripcion: 'Brida ciega de 8" 316SS', cantidad: 1.0, precioManual: 480000.0 }, { descripcion: 'Barra 8 " * 250 mm 316SS', cantidad: 0.25, precioManual: 3594500.0 }, { descripcion: 'Mecanizado acople bridado 8"', cantidad: 1.0, precioManual: 1600000.0 } ] },
    { id: 313, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-8-120', descripcion: 'Acople bridado EJE AG 8" EJE MR 120 mm 304SS', precio: 2877750.0, bom: [ { descripcion: 'Brida ciega de 8" 304SS', cantidad: 1.0, precioManual: 310000.0 }, { descripcion: 'Barra 8 " * 350 mm 304SS', cantidad: 0.35, precioManual: 2765000.0 }, { descripcion: 'Mecanizado acople bridado 8"', cantidad: 1.0, precioManual: 1600000.0 } ] },
    { id: 314, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-8-120-S', descripcion: 'Acople bridado EJE AG 8" EJE MR 120 mm 316SS', precio: 3338075.0, bom: [ { descripcion: 'Brida ciega de 8" 316SS', cantidad: 1.0, precioManual: 480000.0 }, { descripcion: 'Barra 8 " * 350 mm 316SS', cantidad: 0.35, precioManual: 3594500.0 }, { descripcion: 'Mecanizado acople bridado 8"', cantidad: 1.0, precioManual: 1600000.0 } ] },
    { id: 315, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-10-120', descripcion: 'Acople bridado EJE AG 10" EJE MR 120 mm 304SS', precio: 4208000.0, bom: [ { descripcion: 'Brida ciega de 10" 304SS', cantidad: 1.0, precioManual: 508000.0 }, { descripcion: 'Barra 10 " * 450 mm 304SS', cantidad: 0.45, precioManual: 4000000.0 }, { descripcion: 'Mecanizado acople bridado 10"', cantidad: 1.0, precioManual: 1900000.0 } ] },
    { id: 316, categoria: 'ACOPLE_BRIDADO', codigo: 'AB-10-120-S', descripcion: 'Acople bridado EJE AG 10" EJE MR 120 mm 316SS', precio: 5696500.0, bom: [ { descripcion: 'Brida ciega de 10" 316SS', cantidad: 1.0, precioManual: 871500.0 }, { descripcion: 'Barra 10 " * 360 mm 316SS', cantidad: 0.45, precioManual: 6500000.0 }, { descripcion: 'Mecanizado acople bridado 10"', cantidad: 1.0, precioManual: 1900000.0 } ] },
    { id: 317, categoria: 'EJE_MACIZO', codigo: 'EJDA100B', descripcion: 'Eje macizo 1" 500-1000 mm 304SS', precio: 99000.0, bom: [ { descripcion: 'Barra 1 " * 1000  mm 304SS', cantidad: 1.0, precioManual: 39000.0 }, { descripcion: 'Mecanizado eje macizo 1 "', cantidad: 1.0, precioManual: 60000.0 } ] },
    { id: 318, categoria: 'EJE_MACIZO', codigo: 'EJDA100BS', descripcion: 'Eje macizo 1" 500-1000 mm 316SS', precio: 140000.0, bom: [ { descripcion: 'Barra 1 " * 1000  mm 316SS', cantidad: 1.0, precioManual: 80000.0 }, { descripcion: 'Mecanizado eje macizo 1 "', cantidad: 1.0, precioManual: 60000.0 } ] },
    { id: 319, categoria: 'EJE_MACIZO', codigo: 'EJDA100C', descripcion: 'Eje macizo 1 1/4" 500-1000 mm 304SS', precio: 124000.0, bom: [ { descripcion: 'Barra 1 1/4 " * 1000  mm 304SS', cantidad: 1.0, precioManual: 64000.0 }, { descripcion: 'Mecanizado eje macizo 1 1/4"', cantidad: 1.0, precioManual: 60000.0 } ] },
    { id: 320, categoria: 'EJE_MACIZO', codigo: 'EJDA100CS', descripcion: 'Eje macizo 1 1/4" 500-1000 mm 316SS', precio: 180000.0, bom: [ { descripcion: 'Barra 1 1/4 " * 1000  mm 316SS', cantidad: 1.0, precioManual: 120000.0 }, { descripcion: 'Mecanizado eje macizo 1 1/4"', cantidad: 1.0, precioManual: 60000.0 } ] },
    { id: 321, categoria: 'EJE_MACIZO', codigo: 'EJDA100D', descripcion: 'Eje macizo 1 1/2" 500 - 1000 mm 304SS', precio: 164000.0, bom: [ { descripcion: 'Barra 1 1/2 " * 1000  mm 304SS', cantidad: 1.0, precioManual: 87000.0 }, { descripcion: 'Mecanizado eje macizo 1 1/2"', cantidad: 1.0, precioManual: 77000.0 } ] },
    { id: 322, categoria: 'EJE_MACIZO', codigo: 'EJDA100DS', descripcion: 'Eje macizo 1 1/2" 500 - 1000 mm 316SS', precio: 217000.0, bom: [ { descripcion: 'Barra 1 1/2 " * 1000 mm 316', cantidad: 1.0, precioManual: 140000.0 }, { descripcion: 'Mecanizado eje macizo 1 1/2"', cantidad: 1.0, precioManual: 77000.0 } ] },
    { id: 323, categoria: 'EJE_MACIZO', codigo: 'EJDA100E', descripcion: 'Eje macizo 2" 500 - 1000 mm 304SS', precio: 231000.0, bom: [ { descripcion: 'Barra 2 " * 1000  mm 304SS', cantidad: 1.0, precioManual: 154000.0 }, { descripcion: 'Mecanizado eje macizo 2"', cantidad: 1.0, precioManual: 77000.0 } ] },
    { id: 324, categoria: 'EJE_MACIZO', codigo: 'EJDA150B', descripcion: 'Eje macizo 1" 1000-1500 mm 304SS', precio: 118500.0, bom: [ { descripcion: 'Barra 1 " * 1500 mm 304SS', cantidad: 1.5, precioManual: 39000.0 }, { descripcion: 'Mecanizado eje macizo 1"', cantidad: 1.0, precioManual: 60000.0 } ] },
    { id: 325, categoria: 'EJE_MACIZO', codigo: 'EJDA150C', descripcion: 'Eje macizo 1 1/4" 1000-1500 mm 304SS', precio: 156000.0, bom: [ { descripcion: 'Barra 1 1/4 " * 1500 mm 304SS', cantidad: 1.5, precioManual: 64000.0 }, { descripcion: 'Mecanizado eje macizo 1 1/4"', cantidad: 1.0, precioManual: 60000.0 } ] },
    { id: 326, categoria: 'EJE_MACIZO', codigo: 'EJDA150CS', descripcion: 'Eje macizo 1 1/4" 1000-1500 mm 316SS', precio: 240000.0, bom: [ { descripcion: 'Barra 1 1/4 " * 1500 mm 316SS', cantidad: 1.5, precioManual: 120000.0 }, { descripcion: 'Mecanizado eje macizo 1 1/4"', cantidad: 1.0, precioManual: 60000.0 } ] },
    { id: 327, categoria: 'EJE_MACIZO', codigo: 'EJDA150D', descripcion: 'Eje macizo 1 1/2" 1000 - 1500 mm 304SS', precio: 207500.0, bom: [ { descripcion: 'Barra 1 1/2 " * 1500  mm 304SS', cantidad: 1.5, precioManual: 87000.0 }, { descripcion: 'Mecanizado eje macizo 1 1/2"', cantidad: 1.0, precioManual: 77000.0 } ] },
    { id: 328, categoria: 'EJE_MACIZO', codigo: 'EJDA150DS', descripcion: 'Eje macizo 1 1/2" 1000 - 1500 mm 316SS', precio: 287000.0, bom: [ { descripcion: 'Barra 1 1/2 " * 1500  mm 316SS', cantidad: 1.5, precioManual: 140000.0 }, { descripcion: 'Mecanizado eje macizo 1 1/2"', cantidad: 1.0, precioManual: 77000.0 } ] },
    { id: 329, categoria: 'EJE_MACIZO', codigo: 'EJDA150E', descripcion: 'Eje macizo 2" 1000-1500 mm 304SS', precio: 308000.0, bom: [ { descripcion: 'Barra 2 " * 1500  mm 304SS', cantidad: 1.5, precioManual: 154000.0 }, { descripcion: 'Mecanizado eje macizo 2"', cantidad: 1.0, precioManual: 77000.0 } ] },
    { id: 330, categoria: 'EJE_MACIZO', codigo: 'EJDA200B', descripcion: 'Eje macizo 1" 1500-2000 mm 304SS', precio: 138000.0, bom: [ { descripcion: 'Barra 1 " * 2000 mm 304SS', cantidad: 2.0, precioManual: 39000.0 }, { descripcion: 'Mecanizado eje macizo 1"', cantidad: 1.0, precioManual: 60000.0 } ] },
    { id: 331, categoria: 'EJE_MACIZO', codigo: 'EJDA200C', descripcion: 'Eje macizo 1 1/4" 1500-2000 mm 304SS', precio: 188000.0, bom: [ { descripcion: 'Barra 1 1/4 " * 1000  mm 304SS', cantidad: 2.0, precioManual: 64000.0 }, { descripcion: 'Mecanizado eje macizo 1 1/4"', cantidad: 1.0, precioManual: 60000.0 } ] },
    { id: 332, categoria: 'EJE_MACIZO', codigo: 'EJDA200CS', descripcion: 'Eje macizo 1 1/4" 1500-2000 mm 316SS', precio: 320000.0, bom: [ { descripcion: 'Barra 1 1/4 " * 1500 mm 316SS', cantidad: 2.0, precioManual: 120000.0 }, { descripcion: 'Mecanizado eje macizo 1 1/4"', cantidad: 1.0, precioManual: 80000.0 } ] },
    { id: 333, categoria: 'EJE_MACIZO', codigo: 'EJDA200D', descripcion: 'Eje macizo 1 1/2" 2000 mm 304SS', precio: 251000.0, bom: [ { descripcion: 'Barra 1 1/2 " * 2000 mm 304SS', cantidad: 2.0, precioManual: 87000.0 }, { descripcion: 'Mecanizado eje macizo 1 1/2"', cantidad: 1.0, precioManual: 77000.0 } ] },
    { id: 334, categoria: 'EJE_MACIZO', codigo: 'EJDA065B', descripcion: 'Eje macizo 1" 650 mm 304SS', precio: 85350.0, bom: [ { descripcion: 'Barra 1 " * 650 mm 304SS', cantidad: 0.65, precioManual: 39000.0 }, { descripcion: 'Mecanizado eje macizo 1"', cantidad: 1.0, precioManual: 60000.0 } ] },
    { id: 335, categoria: 'EJE_MACIZO', codigo: 'EJDA060BS', descripcion: 'Eje macizo 1" 600 mm 316SS', precio: 112000.0, bom: [ { descripcion: 'Barra 1 " * 650 mm 316SS', cantidad: 0.65, precioManual: 80000.0 }, { descripcion: 'Mecanizado eje macizo 1"', cantidad: 1.0, precioManual: 60000.0 } ] },
    { id: 336, categoria: 'EJE_MACIZO', codigo: 'EJDA090B', descripcion: 'Eje macizo 1" 900 mm 304SS', precio: 95100.0, bom: [ { descripcion: 'Barra 1 " * 900 mm 304SS', cantidad: 0.9, precioManual: 39000.0 }, { descripcion: 'Mecanizado eje macizo 1"', cantidad: 1.0, precioManual: 60000.0 } ] },
    { id: 337, categoria: 'EJE_MACIZO', codigo: 'EJDA109C', descripcion: 'Eje macizo 1 1/4" 1090 mm 304SS', precio: 129760.0, bom: [ { descripcion: 'Barra 1 1/4" * 1090 mm 304SS', cantidad: 1.09, precioManual: 64000.0 }, { descripcion: 'Mecanizado eje macizo 1 1/4"', cantidad: 1.0, precioManual: 60000.0 } ] },
    { id: 338, categoria: 'EJE_MACIZO', codigo: 'EJDA145C', descripcion: 'Eje macizo 1 1/4" 1450 mm 304SS', precio: 152800.0, bom: [ { descripcion: 'Barra 1 1/4" * 1450 mm 304SS', cantidad: 1.45, precioManual: 64000.0 }, { descripcion: 'Mecanizado eje macizo 1 1/4"', cantidad: 1.0, precioManual: 60000.0 } ] },
    { id: 339, categoria: 'EJE_MACIZO', codigo: 'EJDA160E', descripcion: 'Eje macizo 2" 1600 mm 304SS', precio: 323400.0, bom: [ { descripcion: 'Barra 2" * 1600 mm 304SS', cantidad: 1.6, precioManual: 154000.0 }, { descripcion: 'Mecanizado eje macizo 1 1/4"', cantidad: 1.0, precioManual: 77000.0 } ] },
    { id: 340, categoria: 'EJE_MACIZO', codigo: 'EJDA106DS', descripcion: 'Eje macizo 1 1/2" 1060 mm 316SS', precio: 225400.0, bom: [ { descripcion: 'Barra 1 1/2 " * 1060  mm 316SS', cantidad: 1.06, precioManual: 140000.0 }, { descripcion: 'Mecanizado eje macizo 1 1/2"', cantidad: 1.0, precioManual: 77000.0 } ] },
    { id: 341, categoria: 'EJE_MACIZO', codigo: 'EJDA180E', descripcion: 'Eje macizo 2" 1800 mm 304SS', precio: 354200.0, bom: [ { descripcion: 'Barra 2 " * 1800 mm 304SS', cantidad: 1.8, precioManual: 154000.0 }, { descripcion: 'Mecanizado eje macizo 2"', cantidad: 1.0, precioManual: 77000.0 } ] },
    { id: 342, categoria: 'EJE_MACIZO', codigo: 'EJBA150ES', descripcion: 'Eje macizo bridado 2" 1000-1500 mm 316SS', precio: 960000.0, bom: [ { descripcion: 'Barra 2 " * 1500  mm 316SS', cantidad: 1.5, precioManual: 240000.0 }, { descripcion: 'Brida ciega 2"', cantidad: 1.0, precioManual: 120000.0 }, { descripcion: 'Mecanizado eje macizo bridado 2"', cantidad: 1.0, precioManual: 480000.0 } ] },
    { id: 343, categoria: 'EJE_MACIZO', codigo: 'EJDA210E', descripcion: 'Eje macizo 2" 2100 mm 304SS', precio: 400400.0, bom: [ { descripcion: 'Barra 2 " * 2100 mm 304SS', cantidad: 2.1, precioManual: 154000.0 }, { descripcion: 'Mecanizado eje macizo2"', cantidad: 1.0, precioManual: 77000.0 } ] },
    { id: 344, categoria: 'EJE_MACIZO', codigo: 'EJDA059B', descripcion: 'Eje macizo 1" 590 mm 304SS', precio: 83010.0, bom: [ { descripcion: 'Barra 1 " * 590 mm 304SS', cantidad: 0.59, precioManual: 39000.0 }, { descripcion: 'Mecanizado eje macizo 1"', cantidad: 1.0, precioManual: 60000.0 } ] },
    { id: 345, categoria: 'EJE_MACIZO', codigo: 'EJDA086B', descripcion: 'Eje macizo 1" 860 mm 304SS', precio: 93540.0, bom: [ { descripcion: 'Barra 1 " * 860 mm 304SS', cantidad: 0.86, precioManual: 39000.0 }, { descripcion: 'Mecanizado eje macizo 1"', cantidad: 1.0, precioManual: 60000.0 } ] },
    { id: 346, categoria: 'EJE_MACIZO', codigo: 'EJDA135DS', descripcion: 'Eje macizo 1 1/2" 1350 mm 316SS', precio: 266000.0, bom: [ { descripcion: 'Barra 1 1/2 " * 1350  mm 316SS', cantidad: 1.35, precioManual: 140000.0 }, { descripcion: 'Mecanizado eje macizo 1 1/2"', cantidad: 1.0, precioManual: 77000.0 } ] },
    { id: 347, categoria: 'EJE_MACIZO', codigo: 'EJDA180D', descripcion: 'Eje macizo 1 1/2" 1800 mm 304SS', precio: 233600.0, bom: [ { descripcion: 'Barra 1 1/2 " * 1800  mm 304SS', cantidad: 1.8, precioManual: 87000.0 }, { descripcion: 'Mecanizado eje macizo 1 1/2"', cantidad: 1.0, precioManual: 77000.0 } ] },
    { id: 348, categoria: 'EJE_MACIZO', codigo: 'EJDA120BS', descripcion: 'Eje macizo 1" 1200 mm 316SS', precio: 156000.0, bom: [ { descripcion: 'Barra 1 " * 1200 mm 316SS', cantidad: 1.2, precioManual: 80000.0 }, { descripcion: 'Mecanizado eje macizo 1"', cantidad: 1.0, precioManual: 60000.0 } ] },
    { id: 349, categoria: 'EJE_MACIZO', codigo: 'EJDA108B', descripcion: 'Eje macizo 1" 1080 mm 304SS', precio: 102120.0, bom: [ { descripcion: 'Barra 1 " * 1080 mm 304SS', cantidad: 1.08, precioManual: 39000.0 }, { descripcion: 'Mecanizado eje macizo 1"', cantidad: 1.0, precioManual: 60000.0 } ] },
    { id: 350, categoria: 'EJE_MACIZO', codigo: 'EJDA135C', descripcion: 'Eje macizo 1 1/4" 1350 mm 304SS', precio: 146400.0, bom: [ { descripcion: 'Barra 1 1/4 " * 1350  mm 304SS', cantidad: 1.35, precioManual: 64000.0 }, { descripcion: 'Mecanizado eje macizo 1 1/4"', cantidad: 1.0, precioManual: 60000.0 } ] },
    { id: 351, categoria: 'EJE_MACIZO', codigo: 'EJDA162E', descripcion: 'Eje macizo 2" 1620 mm 304SS', precio: 326480.0, bom: [ { descripcion: 'Barra 2 " * 1620  mm 304SS', cantidad: 1.62, precioManual: 154000.0 }, { descripcion: 'Mecanizado eje macizo 2"', cantidad: 1.0, precioManual: 77000.0 } ] },
    { id: 352, categoria: 'EJE_MACIZO', codigo: 'EJDA184E', descripcion: 'Eje macizo 2" 1840 mm 304SS', precio: 360360.0, bom: [ { descripcion: 'Barra 2 " * 1840  mm 304SS', cantidad: 1.84, precioManual: 154000.0 }, { descripcion: 'Mecanizado eje macizo 2"', cantidad: 1.0, precioManual: 77000.0 } ] },
    { id: 353, categoria: 'EJE_MACIZO', codigo: 'EJDA206D', descripcion: 'Eje macizo 1 1/2" 2060 mm 304SS', precio: 256220.0, bom: [ { descripcion: 'Barra 1 1/2 " * 2060  mm 304SS', cantidad: 2.06, precioManual: 87000.0 }, { descripcion: 'Mecanizado eje macizo 1 1/2"', cantidad: 1.0, precioManual: 77000.0 } ] },
    { id: 354, categoria: 'EJE_MACIZO', codigo: 'EJDA135D', descripcion: 'Eje macizo 1 1/2" 1350 mm 304SS', precio: 194450.0, bom: [ { descripcion: 'Barra 1 1/2 " * 1350  mm 304SS', cantidad: 1.35, precioManual: 87000.0 }, { descripcion: 'Mecanizado eje macizo 1 1/2"', cantidad: 1.0, precioManual: 77000.0 } ] },
    { id: 355, categoria: 'EJE_MACIZO', codigo: 'EJDA220D', descripcion: 'Eje macizo 1 1/2" 2200 mm 304SS', precio: 268400.0, bom: [ { descripcion: 'Barra 1 1/2 " * 2200  mm 304SS', cantidad: 2.2, precioManual: 87000.0 }, { descripcion: 'Mecanizado eje macizo 1 1/2"', cantidad: 1.0, precioManual: 77000.0 } ] },
    { id: 356, categoria: 'EJE_MACIZO', codigo: 'EJDA230D', descripcion: 'Eje macizo 1 1/2" 2300 mm 304SS', precio: 277100.0, bom: [ { descripcion: 'Barra 1 1/2 " * 2300  mm 304SS', cantidad: 2.3, precioManual: 87000.0 }, { descripcion: 'Mecanizado eje macizo 1 1/2"', cantidad: 1.0, precioManual: 77000.0 } ] },
    { id: 357, categoria: 'EJE_MACIZO', codigo: 'EJDA070E', descripcion: 'Eje macizo 2" 700 mm 304SS', precio: 184800.0, bom: [ { descripcion: 'Barra 2 " * 700  mm 304SS', cantidad: 0.7, precioManual: 154000.0 }, { descripcion: 'Mecanizado eje macizo 2"', cantidad: 1.0, precioManual: 77000.0 } ] },
    { id: 358, categoria: 'EJE_MACIZO', codigo: 'EJDA260E', descripcion: 'Eje macizo 2" 2600 mm 304SS', precio: 477400.0, bom: [ { descripcion: 'Barra 2 " * 2600  mm 304SS', cantidad: 2.6, precioManual: 154000.0 }, { descripcion: 'Mecanizado eje macizo 2"', cantidad: 1.0, precioManual: 77000.0 } ] },
    { id: 359, categoria: 'EJE_MACIZO', codigo: 'EJDA264E', descripcion: 'Eje macizo 2" 2640 mm 304SS', precio: 483560.0, bom: [ { descripcion: 'Barra 2 " * 2640  mm 304SS', cantidad: 2.64, precioManual: 154000.0 }, { descripcion: 'Mecanizado eje macizo 2"', cantidad: 1.0, precioManual: 77000.0 } ] },
    { id: 360, categoria: 'EJE_MACIZO', codigo: 'EJDA125E', descripcion: 'Eje macizo 2" 1250 mm 304SS', precio: 269500.0, bom: [ { descripcion: 'Barra 2 " * 1250  mm 304SS', cantidad: 1.25, precioManual: 154000.0 }, { descripcion: 'Mecanizado eje macizo 2"', cantidad: 1.0, precioManual: 77000.0 } ] },
    { id: 361, categoria: 'EJE_MACIZO', codigo: 'EJDA216E', descripcion: 'Eje macizo 2" 2160 mm 304SS', precio: 409640.0, bom: [ { descripcion: 'Barra 2 " * 2160  mm 304SS', cantidad: 2.16, precioManual: 154000.0 }, { descripcion: 'Mecanizado eje macizo 2"', cantidad: 1.0, precioManual: 77000.0 } ] },
    { id: 362, categoria: 'EJE_MACIZO', codigo: 'EJDA066C', descripcion: 'Eje macizo 1 1/4" 660 mm 304SS', precio: 102240.0, bom: [ { descripcion: 'Barra 1 1/4 " * 660  mm 304SS', cantidad: 0.66, precioManual: 64000.0 }, { descripcion: 'Mecanizado eje macizo 1 1/4"', cantidad: 1.0, precioManual: 60000.0 } ] },
    { id: 363, categoria: 'EJE_MACIZO', codigo: 'EJDA125B', descripcion: 'Eje macizo 1" 1250 mm 304SS', precio: 108750.0, bom: [ { descripcion: 'Barra 1 " * 1250 mm 304SS', cantidad: 1.25, precioManual: 39000.0 }, { descripcion: 'Mecanizado eje macizo 1"', cantidad: 1.0, precioManual: 60000.0 } ] },
    { id: 364, categoria: 'EJE_MACIZO', codigo: 'EJBA100E', descripcion: 'Eje macizo 2" 1000 mm 304SS', precio: 714000.0, bom: [ { descripcion: 'Barra 2 " * 1000  mm 304SS', cantidad: 1.0, precioManual: 154000.0 }, { descripcion: 'Brida ciega 2"', cantidad: 1.0, precioManual: 80000.0 }, { descripcion: 'Mecanizado eje macizo bridado 2"', cantidad: 1.0, precioManual: 480000.0 } ] },
    { id: 365, categoria: 'EJE_MACIZO', codigo: 'EJBA130E', descripcion: 'Eje macizo bridado 2" 1300 mm 304SS', precio: 760200.0, bom: [ { descripcion: 'Barra 2 " * 1300  mm 304SS', cantidad: 1.3, precioManual: 154000.0 }, { descripcion: 'Brida ciega 2"', cantidad: 1.0, precioManual: 80000.0 }, { descripcion: 'Mecanizado eje macizo bridado 2"', cantidad: 1.0, precioManual: 480000.0 } ] },
    { id: 366, categoria: 'EJE_MACIZO', codigo: 'EJBA200C', descripcion: 'Eje macizo bridado 1 1/4" 2000 mm 304SS', precio: 588000.0, bom: [ { descripcion: 'Barra 1 1/4 " * 2000  mm 304SS', cantidad: 2.0, precioManual: 64000.0 }, { descripcion: 'Brida ciega 1 1/4"', cantidad: 1.0, precioManual: 60000.0 }, { descripcion: 'Mecanizado eje macizo bridado 1 1/4"', cantidad: 1.0, precioManual: 400000.0 } ] },
    { id: 367, categoria: 'EJE_MACIZO', codigo: 'EJBA120D', descripcion: 'Eje macizo bridado 1 1/2" 1200 mm 304SS', precio: 569400.0, bom: [ { descripcion: 'Barra 1 1/2 " * 1200  mm 304SS', cantidad: 1.2, precioManual: 87000.0 }, { descripcion: 'Brida ciega 1 1/2"', cantidad: 1.0, precioManual: 65000.0 }, { descripcion: 'Mecanizado eje macizo bridado 1 1/2"', cantidad: 1.0, precioManual: 400000.0 } ] },
    { id: 368, categoria: 'EJE_MACIZO', codigo: 'EJBA120E', descripcion: 'Eje macizo bridado 2" 1200 mm 304SS', precio: 739800.0, bom: [ { descripcion: 'Barra 2 " * 1200  mm 304SS', cantidad: 1.2, precioManual: 154000.0 }, { descripcion: 'Brida ciega 2"', cantidad: 1.0, precioManual: 75000.0 }, { descripcion: 'Mecanizado eje macizo bridado 2"', cantidad: 1.0, precioManual: 480000.0 } ] },
    { id: 369, categoria: 'EJE_TUBULAR', codigo: 'EJBC200D', descripcion: 'Eje tubular 1 1/2" Hasta 2000 mm 304SS', precio: 590000.0, bom: [ { descripcion: 'Brida ciega de 1 1/2" 304SS', cantidad: 1.0, precioManual: 65000.0 }, { descripcion: 'Tubo de 1 1/2" SCH 40 304SS  HASTA 2000 mm', cantidad: 0.5, precioManual: 250000.0 }, { descripcion: 'Maquinado de eje tubular de 1 1/2"', cantidad: 1.0, precioManual: 400000.0 } ] },
    { id: 370, categoria: 'EJE_TUBULAR', codigo: 'EJBC200DS', descripcion: 'Eje tubular 1 1/2" Hasta 2000 mm 316SS', precio: 600000.0, bom: [ { descripcion: 'Brida ciega de 1 1/2" 316SS', cantidad: 1.0, precioManual: 45000.0 }, { descripcion: 'Tubo de 1 1/2" SCH 40 316SS  HASTA 2000 mm', cantidad: 0.5, precioManual: 310000.0 }, { descripcion: 'Maquinado de eje tubular de 1 1/2"', cantidad: 1.0, precioManual: 400000.0 } ] },
    { id: 371, categoria: 'EJE_TUBULAR', codigo: 'EJBC200E', descripcion: 'Eje tubular 2" Hasta 2000 mm 304SS', precio: 850000.0, bom: [ { descripcion: 'Brida ciega de 2" 304SS', cantidad: 1.0, precioManual: 80000.0 }, { descripcion: 'Tubo de 2" SCH 40 304SS  HASTA 2000 mm', cantidad: 0.5, precioManual: 440000.00000000006 }, { descripcion: 'Maquinado de eje tubular de 2"', cantidad: 1.0, precioManual: 550000.0 } ] },
    { id: 372, categoria: 'EJE_TUBULAR', codigo: 'EJBC200ES', descripcion: 'Eje tubular 2" Hasta 2000 mm 316SS', precio: 1195000.0, bom: [ { descripcion: 'Brida ciega de 2" 316SS', cantidad: 1.0, precioManual: 120000.0 }, { descripcion: 'Tubo de 2" SCH 40 316SS  HASTA 2000 mm', cantidad: 0.5, precioManual: 1050000.0 }, { descripcion: 'Maquinado de eje tubular de 2"', cantidad: 1.0, precioManual: 550000.0 } ] },
    { id: 373, categoria: 'EJE_TUBULAR', codigo: 'EJBC200F', descripcion: 'Eje tubular 2 1/2" Hasta 2000 mm 304SS', precio: 1001000.0, bom: [ { descripcion: 'Brida ciega de 2 1/2" 304SS', cantidad: 1.0, precioManual: 82000.0 }, { descripcion: 'Tubo de 2 1/2" SCH 40 304SS 2000 mm', cantidad: 0.5, precioManual: 638000.0 }, { descripcion: 'Maquinado de eje tubular de 2 1/2"', cantidad: 1.0, precioManual: 600000.0 } ] },
    { id: 374, categoria: 'EJE_TUBULAR', codigo: 'EJBC200FS', descripcion: 'Eje tubular 2 1/2" Hasta 2000 mm 316SS', precio: 1368000.0, bom: [ { descripcion: 'Brida ciega de 2 1/2" 316SS', cantidad: 1.0, precioManual: 130000.0 }, { descripcion: 'Tubo de 2 1/2" SCH 40 316SS 2000 mm', cantidad: 0.5, precioManual: 1276000.0 }, { descripcion: 'Maquinado de eje tubular de 2 1/2"', cantidad: 1.0, precioManual: 600000.0 } ] },
    { id: 375, categoria: 'EJE_TUBULAR', codigo: 'EJBC200G', descripcion: 'Eje tubular 3" Hasta 2000 mm 304SS', precio: 1524032.0, bom: [ { descripcion: 'Brida ciega de 3" 304SS', cantidad: 1.0, precioManual: 98250.0 }, { descripcion: 'Tubo de 3" SCH 40 304SS 2000 mm', cantidad: 0.5, precioManual: 751564.0000000001 }, { descripcion: 'Maquinado de eje tubular de 3"', cantidad: 1.0, precioManual: 1050000.0 } ] },
    { id: 376, categoria: 'EJE_TUBULAR', codigo: 'EJBC200GS', descripcion: 'Eje tubular 3" Hasta 2000 mm 316SS', precio: 1919000.0, bom: [ { descripcion: 'Brida ciega de 3" 316SS', cantidad: 1.0, precioManual: 209000.00000000003 }, { descripcion: 'Tubo de 3" SCH 40 316SS 2000 mm', cantidad: 0.5, precioManual: 1320000.0 }, { descripcion: 'Maquinado de eje tubular de 3"', cantidad: 1.0, precioManual: 1050000.0 } ] },
    { id: 377, categoria: 'EJE_TUBULAR', codigo: 'EJBC200I', descripcion: 'Eje tubular 4" Hasta 2000 mm 304SS', precio: 2354850.0, bom: [ { descripcion: 'Brida ciega de 4" 304SS', cantidad: 1.0, precioManual: 148500.0 }, { descripcion: 'Tubo de 4" SCH 40 304SS 3500 mm', cantidad: 0.5, precioManual: 1052700.0 }, { descripcion: 'Maquinado de eje tubular de 4"', cantidad: 1.0, precioManual: 1680000.0 } ] },
    { id: 378, categoria: 'EJE_TUBULAR', codigo: 'EJBC200IS', descripcion: 'Eje tubular 4" Hasta 2000 mm 316SS', precio: 2827700.0, bom: [ { descripcion: 'Brida ciega de 4" 316SS', cantidad: 1.0, precioManual: 271700.0 }, { descripcion: 'Tubo de 4" SCH 40 316SS 3500 mm', cantidad: 0.5, precioManual: 1752000.0 }, { descripcion: 'Maquinado de eje tubular de 4"', cantidad: 1.0, precioManual: 1680000.0 } ] },
    { id: 379, categoria: 'EJE_TUBULAR', codigo: 'EJBC200J', descripcion: 'Eje tubular 6" Hasta 2000 mm 304SS', precio: 4001400.0, bom: [ { descripcion: 'Brida ciega de 6" 304SS', cantidad: 1.0, precioManual: 212000.0 }, { descripcion: 'Tubo de 6" SCH 40 304SS 2000 mm', cantidad: 0.5, precioManual: 2978800.0000000005 }, { descripcion: 'Maquinado de eje tubular de 6"', cantidad: 1.0, precioManual: 2300000.0 } ] },
    { id: 380, categoria: 'EJE_TUBULAR', codigo: 'EJBC350D', descripcion: 'Eje tubular 1 1/2" Hasta 3500 mm 304SS', precio: 652500.0, bom: [ { descripcion: 'Brida ciega de 1 1/2" 304SS', cantidad: 1.0, precioManual: 65000.0 }, { descripcion: 'Tubo de 1 1/2" SCH 40 304SS  HASTA 3500 mm', cantidad: 0.75, precioManual: 250000.0 }, { descripcion: 'Maquinado de eje tubular de 1 1/2"', cantidad: 1.0, precioManual: 400000.0 } ] },
    { id: 381, categoria: 'EJE_TUBULAR', codigo: 'EJBC350E', descripcion: 'Eje tubular 2" 2000-3500 mm 304SS', precio: 960000.0, bom: [ { descripcion: 'Brida ciega de 2 " 304SS', cantidad: 1.0, precioManual: 80000.0 }, { descripcion: 'Tubo de 2 " SCH 40 304SS 3500 mm', cantidad: 0.75, precioManual: 440000.00000000006 }, { descripcion: 'Maquinado de eje tubular de 2 "', cantidad: 1.0, precioManual: 550000.0 } ] },
    { id: 382, categoria: 'EJE_TUBULAR', codigo: 'EJBC350ES', descripcion: 'Eje tubular 2" 2000-3500 mm 316SS', precio: 1457500.0, bom: [ { descripcion: 'Brida ciega de 2 " 316SS', cantidad: 1.0, precioManual: 120000.0 }, { descripcion: 'Tubo de 2 " SCH 40 316SS 3500 mm', cantidad: 0.75, precioManual: 1050000.0 }, { descripcion: 'Maquinado de eje tubular de 2 "', cantidad: 1.0, precioManual: 550000.0 } ] },
    { id: 383, categoria: 'EJE_TUBULAR', codigo: 'EJBC350F', descripcion: 'Eje tubular 2 1/2" 2000-3500 mm 304SS', precio: 1158500.0, bom: [ { descripcion: 'Brida ciega de 2 1/2" 304SS', cantidad: 1.0, precioManual: 80000.0 }, { descripcion: 'Tubo de 2 1/2" SCH 40 304SS 3500 mm', cantidad: 0.75, precioManual: 638000.0 }, { descripcion: 'Maquinado de eje tubular de 2 1/2"', cantidad: 1.0, precioManual: 600000.0 } ] },
    { id: 384, categoria: 'EJE_TUBULAR', codigo: 'EJBC350FS', descripcion: 'Eje tubular 2 1/2" 2000-3500 mm 316SS', precio: 1687000.0, bom: [ { descripcion: 'Brida ciega de 2 1/2" 316SS', cantidad: 1.0, precioManual: 130000.0 }, { descripcion: 'Tubo de 2 1/2" SCH 40 316SS 3500 mm', cantidad: 0.75, precioManual: 1276000.0 }, { descripcion: 'Maquinado de eje tubular de 2 1/2"', cantidad: 1.0, precioManual: 600000.0 } ] },
    { id: 385, categoria: 'EJE_TUBULAR', codigo: 'EJBC350G', descripcion: 'Eje tubular 3"  2000-3500 mm 304SS', precio: 1749501.2000000002, bom: [ { descripcion: 'Brida ciega de 3" 304SS', cantidad: 1.0, precioManual: 98250.0 }, { descripcion: 'Tubo de 3" SCH 40 304SS  3000-3500 mm', cantidad: 0.8, precioManual: 751564.0000000001 }, { descripcion: 'Maquinado de eje tubular de 3"', cantidad: 1.0, precioManual: 1050000.0 } ] },
    { id: 386, categoria: 'EJE_TUBULAR', codigo: 'EJBC350GS', descripcion: 'Eje tubular 3"  2000-3500 mm 316SS', precio: 2315000.0, bom: [ { descripcion: 'Brida ciega de 3" 316SS', cantidad: 1.0, precioManual: 209000.00000000003 }, { descripcion: 'Tubo de 3" SCH 40 316SS 3800 mm', cantidad: 0.8, precioManual: 1320000.0 }, { descripcion: 'Maquinado de eje tubular de 3"', cantidad: 1.0, precioManual: 1050000.0 } ] },
    { id: 387, categoria: 'EJE_TUBULAR', codigo: 'EJBC350I', descripcion: 'Eje tubular 4" 2000-3500mm 304SS', precio: 2670660.0, bom: [ { descripcion: 'Brida ciega de 4" 304SS', cantidad: 1.0, precioManual: 148500.0 }, { descripcion: 'Tubo de 4" SCH 40 304SS 3500 mm', cantidad: 0.8, precioManual: 1052700.0 }, { descripcion: 'Maquinado de eje tubular de 4"', cantidad: 1.0, precioManual: 1680000.0 } ] },
    { id: 388, categoria: 'EJE_TUBULAR', codigo: 'EJBC350IS', descripcion: 'Eje tubular 4" 2000-3500 mm 316SS', precio: 3319600.0, bom: [ { descripcion: 'Brida ciega de 4" 316SS', cantidad: 1.0, precioManual: 325600.0 }, { descripcion: 'Tubo de 4" SCH 40 316SS 3,5 m max', cantidad: 0.75, precioManual: 1752000.0 }, { descripcion: 'Maquinado de eje tubular de 4"', cantidad: 1.0, precioManual: 1680000.0 } ] },
    { id: 389, categoria: 'EJE_TUBULAR', codigo: 'EJBC350J', descripcion: 'Eje tubular 6" 2000-3500 mm 304SS', precio: 4895040.0, bom: [ { descripcion: 'Brida ciega de 6" 304SS', cantidad: 1.0, precioManual: 212000.0 }, { descripcion: 'Tubo de 6" SCH 40 304SS  2000-3500 mm', cantidad: 0.8, precioManual: 2978800.0000000005 }, { descripcion: 'Maquinado de eje tubular de 6"', cantidad: 1.0, precioManual: 2300000.0 } ] },
    { id: 390, categoria: 'EJE_TUBULAR', codigo: 'EJBC350JS', descripcion: 'Eje tubular 6" 2000-3500 mm 316SS', precio: 5510000.0, bom: [ { descripcion: 'Brida ciega de 6" 316SS', cantidad: 1.0, precioManual: 330000.0 }, { descripcion: 'Tubo de 6" SCH 40 316SS  2000-3500 mm', cantidad: 0.8, precioManual: 3600000.0 }, { descripcion: 'Maquinado de eje tubular de 6"', cantidad: 1.0, precioManual: 2300000.0 } ] },
    { id: 391, categoria: 'EJE_TUBULAR', codigo: 'EJBC350KS', descripcion: 'Eje tubular 8" 2000-3500 mm 316SS', precio: 7796400.0, bom: [ { descripcion: 'Brida ciega de 8" 316SS', cantidad: 1.0, precioManual: 480000.0 }, { descripcion: 'Tubo de 8" SCH 40 316SS  2000-3500 mm', cantidad: 0.8, precioManual: 4770500.0 }, { descripcion: 'Maquinado de eje tubular de 8"', cantidad: 1.0, precioManual: 3500000.0 } ] },
    { id: 392, categoria: 'EJE_TUBULAR', codigo: 'EJBC350L', descripcion: 'Eje tubular 10" 2000-3500 mm 304SS', precio: 10980000.0, bom: [ { descripcion: 'Brida ciega de 10 " 304SS', cantidad: 1.0, precioManual: 350000.0 }, { descripcion: 'Tubo de 10 " SCH 40 304SS 3500 mm', cantidad: 1.0, precioManual: 5830000.000000001 }, { descripcion: 'Maquinado de eje tubular de 10 "', cantidad: 1.0, precioManual: 4800000.0 } ] },
    { id: 393, categoria: 'EJE_TUBULAR', codigo: 'EJBC350LS', descripcion: 'Eje tubular 10" 2000-3500 mm 316SS', precio: 20171500.0, bom: [ { descripcion: 'Brida ciega de 10 " 316SS', cantidad: 1.0, precioManual: 871500.0 }, { descripcion: 'Tubo de 10 " SCH 40 316SS 3500 mm', cantidad: 1.0, precioManual: 14500000.0 }, { descripcion: 'Maquinado de eje tubular de 10 "', cantidad: 1.0, precioManual: 4800000.0 } ] },
    { id: 394, categoria: 'EJE_TUBULAR', codigo: 'EJBC580F', descripcion: 'Eje tubular 2 1/2" 3500-5800 mm 304SS', precio: 1318000.0, bom: [ { descripcion: 'Brida ciega de 2 1/2" 304SS', cantidad: 1.0, precioManual: 80000.0 }, { descripcion: 'Tubo de 2 1/2" SCH 40 304SS 5800 mm', cantidad: 1.0, precioManual: 638000.0 }, { descripcion: 'Maquinado de eje tubular de 2 1/2"', cantidad: 1.0, precioManual: 600000.0 } ] },
    { id: 395, categoria: 'EJE_TUBULAR', codigo: 'EJBC580FS', descripcion: 'Eje tubular 2 1/2" 3500-5800 mm 316SS', precio: 2006000.0, bom: [ { descripcion: 'Brida ciega de 2 1/2" 316SS', cantidad: 1.0, precioManual: 130000.0 }, { descripcion: 'Tubo de 2 1/2" SCH 40 316 SS 5800 mm', cantidad: 1.0, precioManual: 1276000.0 }, { descripcion: 'Maquinado de eje tubular de 2 1/2"', cantidad: 1.0, precioManual: 600000.0 } ] },
    { id: 396, categoria: 'EJE_TUBULAR', codigo: 'EJBC580G', descripcion: 'Eje tubular 3" 3500-5800 mm 304SS', precio: 1899814.0, bom: [ { descripcion: 'Brida ciega de 3" 304SS', cantidad: 1.0, precioManual: 98250.0 }, { descripcion: 'Tubo de 3" SCH 40 304SS 5800 mm', cantidad: 1.0, precioManual: 751564.0000000001 }, { descripcion: 'Maquinado de eje tubular de 3"', cantidad: 1.0, precioManual: 1050000.0 } ] },
    { id: 397, categoria: 'EJE_TUBULAR', codigo: 'EJBC580I', descripcion: 'Eje tubular 4" 3500-5800 mm 304SS', precio: 2881200.0, bom: [ { descripcion: 'Brida ciega de 4" 304SS', cantidad: 1.0, precioManual: 148500.0 }, { descripcion: 'Tubo de 4" SCH 40 304SS 4200 mm', cantidad: 1.0, precioManual: 1052700.0 }, { descripcion: 'Maquinado de eje tubular de 4"', cantidad: 1.0, precioManual: 1680000.0 } ] },
    { id: 398, categoria: 'EJE_TUBULAR', codigo: 'EJBC580IS', descripcion: 'Eje tubular 4" 3500-5800 mm 316SS', precio: 3757600.0, bom: [ { descripcion: 'Brida ciega de 4" 316SS', cantidad: 1.0, precioManual: 325600.0 }, { descripcion: 'Tubo de 4" SCH 40 316SS 5,8 m max', cantidad: 1.0, precioManual: 1752000.0 }, { descripcion: 'Maquinado de eje tubular de 4"', cantidad: 1.0, precioManual: 1680000.0 } ] },
    { id: 399, categoria: 'EJE_TUBULAR', codigo: 'EJBC580J', descripcion: 'Eje tubular 6" 3500-5800 mm 304SS', precio: 5490800.0, bom: [ { descripcion: 'Brida ciega de 6" 304SS', cantidad: 1.0, precioManual: 212000.0 }, { descripcion: 'Tubo de 6" SCH 40 304SS  4100 mm', cantidad: 1.0, precioManual: 2978800.0000000005 }, { descripcion: 'Maquinado de eje tubular de 6"', cantidad: 1.0, precioManual: 2300000.0 } ] },
    { id: 400, categoria: 'EJE_TUBULAR', codigo: 'EJBC580JS', descripcion: 'Eje tubular 6" 3500-5800 mm 316SS', precio: 6230000.0, bom: [ { descripcion: 'Brida ciega de 6" 316SS', cantidad: 1.0, precioManual: 330000.0 }, { descripcion: 'Tubo de 6" SCH 40 316SS  5800 mm', cantidad: 1.0, precioManual: 3600000.0 }, { descripcion: 'Maquinado de eje tubular de 6"', cantidad: 1.0, precioManual: 2300000.0 } ] },
    { id: 401, categoria: 'EJE_TUBULAR', codigo: 'EJBC580K', descripcion: 'Eje tubular 8" 3500-5800 mm 304SS', precio: 8479500.0, bom: [ { descripcion: 'Brida ciega de 8" 304SS', cantidad: 1.0, precioManual: 310000.0 }, { descripcion: 'Tubo de 8" SCH 40 304SS 5800 mm', cantidad: 1.0, precioManual: 4669500.0 }, { descripcion: 'Maquinado de eje tubular de 8"', cantidad: 1.0, precioManual: 3500000.0 } ] },
    { id: 402, categoria: 'EJE_TUBULAR', codigo: 'EJBC580KS', descripcion: 'Eje tubular 8" 3500-5800 mm 316SS', precio: 8750500.0, bom: [ { descripcion: 'Brida ciega de 8" 316SS', cantidad: 1.0, precioManual: 480000.0 }, { descripcion: 'Tubo de 8" SCH 40 316SS 5800 mm', cantidad: 1.0, precioManual: 4770500.0 }, { descripcion: 'Maquinado de eje tubular de 8"', cantidad: 1.0, precioManual: 3500000.0 } ] },
    { id: 403, categoria: 'EJE_TUBULAR', codigo: 'EJBC580M', descripcion: 'Eje tubular 5" 3500-5800 mm 304SS', precio: 3463000.0, bom: [ { descripcion: 'Brida S-O de 5" 304SS', cantidad: 1.0, precioManual: 130000.0 }, { descripcion: 'Tubo de 5" SCH 40 304SS 5800 mm', cantidad: 1.0, precioManual: 1333000.0 }, { descripcion: 'Maquinado de eje tubular de 5"', cantidad: 1.0, precioManual: 2000000.0 } ] },
    { id: 404, categoria: 'EJE_TUBULAR', codigo: 'EJBC270G', descripcion: 'Eje tubular 3" 2700 mm 304SS', precio: 1711923.0, bom: [ { descripcion: 'Brida ciega de 3" 304SS', cantidad: 1.0, precioManual: 98250.0 }, { descripcion: 'Tubo de 3" SCH 40 304SS  2700 mm', cantidad: 0.75, precioManual: 751564.0000000001 }, { descripcion: 'Maquinado de eje tubular de 3"', cantidad: 1.0, precioManual: 1050000.0 } ] },
    { id: 405, categoria: 'EJE_TUBULAR', codigo: 'EJBC330E', descripcion: 'Eje tubular 2" 3300 mm 304SS', precio: 960000.0, bom: [ { descripcion: 'Brida ciega 2" 304SS', cantidad: 1.0, precioManual: 80000.0 }, { descripcion: 'Tubo 2 " SCH 40 3300  mm 304SS', cantidad: 0.75, precioManual: 440000.00000000006 }, { descripcion: 'Mecanizado eje tubular  2"', cantidad: 1.0, precioManual: 550000.0 } ] },
    { id: 406, categoria: 'EJE_TUBULAR', codigo: 'EJBC740JR', descripcion: 'Eje tubular 6" 7400 mm A53', precio: 3160010.0, bom: [ { descripcion: 'Brida ciega de 6" A36', cantidad: 3.0, precioManual: 62500.0 }, { descripcion: 'Tubo de 6" SCH 40 A36 7400 mm', cantidad: 1.5, precioManual: 448340.0 }, { descripcion: 'Maquinado de eje tubular de 6"', cantidad: 1.0, precioManual: 2300000.0 } ] },
    { id: 407, categoria: 'EJE_TUBULAR', codigo: 'EJBC380G', descripcion: 'Eje tubular 3" 3800 mm 304SS', precio: 1787079.4000000001, bom: [ { descripcion: 'Brida ciega de 3" 304SS', cantidad: 1.0, precioManual: 98250.0 }, { descripcion: 'Tubo de 3" SCH 40 304SS 3800 mm', cantidad: 0.85, precioManual: 751564.0000000001 }, { descripcion: 'Maquinado de eje tubular de 3"', cantidad: 1.0, precioManual: 1050000.0 } ] },
    { id: 408, categoria: 'EJE_TUBULAR', codigo: 'EJBC240G', descripcion: 'Eje tubular 3" 2400 mm 304SS', precio: 1711923.0, bom: [ { descripcion: 'Brida ciega de 3" 304SS', cantidad: 1.0, precioManual: 98250.0 }, { descripcion: 'Tubo de 3" SCH 40 304SS 2400 mm', cantidad: 0.75, precioManual: 751564.0000000001 }, { descripcion: 'Maquinado de eje tubular de 3"', cantidad: 1.0, precioManual: 1050000.0 } ] },
    { id: 409, categoria: 'EJE_TUBULAR', codigo: 'EJBC270I', descripcion: 'Eje tubular 4" 2700 mm 304SS', precio: 2618025.0, bom: [ { descripcion: 'Brida ciega de 4" 304SS', cantidad: 1.0, precioManual: 148500.0 }, { descripcion: 'Tubo de 4" SCH 40 304SS 2700 mm', cantidad: 0.75, precioManual: 1052700.0 }, { descripcion: 'Maquinado de eje tubular de 4"', cantidad: 1.0, precioManual: 1680000.0 } ] },
    { id: 410, categoria: 'EJE_TUBULAR', codigo: 'EJBC420G', descripcion: 'Eje tubular 3" 4200 mm 304SS', precio: 1899814.0, bom: [ { descripcion: 'Brida ciega de 3" 304SS', cantidad: 1.0, precioManual: 98250.0 }, { descripcion: 'Tubo de 3" SCH 40 304SS 4200 mm', cantidad: 1.0, precioManual: 751564.0000000001 }, { descripcion: 'Maquinado de eje tubular de 3"', cantidad: 1.0, precioManual: 1050000.0 } ] },
    { id: 411, categoria: 'EJE_TUBULAR', codigo: 'EJBC410JS', descripcion: 'Eje tubular 6" 4100 mm 316SS', precio: 6230000.0, bom: [ { descripcion: 'Brida ciega de 6" 316SS', cantidad: 1.0, precioManual: 330000.0 }, { descripcion: 'Tubo de 6" SCH 40 316SS  4100 mm', cantidad: 1.0, precioManual: 3600000.0 }, { descripcion: 'Maquinado de eje tubular de 6"', cantidad: 1.0, precioManual: 2300000.0 } ] },
    { id: 412, categoria: 'EJE_TUBULAR', codigo: 'EJBC180F', descripcion: 'Eje tubular 2 1/2" 1800 mm 304SS', precio: 1160500.0, bom: [ { descripcion: 'Brida ciega de 2 1/2" 304SS', cantidad: 1.0, precioManual: 82000.0 }, { descripcion: 'Tubo de 2 1/2" SCH 40 304SS 1800 mm', cantidad: 0.75, precioManual: 638000.0 }, { descripcion: 'Maquinado de eje tubular de 2 1/2"', cantidad: 1.0, precioManual: 600000.0 } ] },
    { id: 413, categoria: 'EJE_TUBULAR', codigo: 'EJBC300K', descripcion: 'Eje tubular 8" 3000 mm 304SS', precio: 8479500.0, bom: [ { descripcion: 'Brida ciega de 8" 304SS', cantidad: 1.0, precioManual: 310000.0 }, { descripcion: 'Tubo de 8" SCH 40 304SS 3000 mm', cantidad: 1.0, precioManual: 4669500.0 }, { descripcion: 'Maquinado de eje tubular de 8"', cantidad: 1.0, precioManual: 3500000.0 } ] },
    { id: 414, categoria: 'EJE_TUBULAR', codigo: 'EJBC370F', descripcion: 'Eje tubular 2 1/2" 3700 mm 304SS', precio: 1222300.0, bom: [ { descripcion: 'Brida ciega de 2 1/2" 304SS', cantidad: 1.0, precioManual: 80000.0 }, { descripcion: 'Tubo de 2 1/2" SCH 40 304SS 3700 mm', cantidad: 0.85, precioManual: 638000.0 }, { descripcion: 'Maquinado de eje tubular de 2 1/2"', cantidad: 1.0, precioManual: 600000.0 } ] },
    { id: 415, categoria: 'EJE_TUBULAR', codigo: 'EJBC550F', descripcion: 'Eje tubular 2 1/2" 5500 mm 304SS', precio: 1318000.0, bom: [ { descripcion: 'Brida ciega de 2 1/2" 304SS', cantidad: 1.0, precioManual: 80000.0 }, { descripcion: 'Tubo de 2 1/2" SCH 40 304SS 5500 mm', cantidad: 1.0, precioManual: 638000.0 }, { descripcion: 'Maquinado de eje tubular de 2 1/2"', cantidad: 1.0, precioManual: 600000.0 } ] },
    { id: 416, categoria: 'EJE_TUBULAR', codigo: 'EJBC420I', descripcion: 'Eje tubular 4" 4200 mm 304SS', precio: 2881200.0, bom: [ { descripcion: 'Brida ciega de 4" 304SS', cantidad: 1.0, precioManual: 148500.0 }, { descripcion: 'Tubo de 4" SCH 40 304SS 4200 mm', cantidad: 1.0, precioManual: 1052700.0 }, { descripcion: 'Maquinado de eje tubular de 4"', cantidad: 1.0, precioManual: 1680000.0 } ] },
    { id: 417, categoria: 'EJE_TUBULAR', codigo: 'EJBC170IS', descripcion: 'Eje tubular 4" 1700 mm 316SS', precio: 3319600.0, bom: [ { descripcion: 'Brida ciega de 4" 316SS', cantidad: 1.0, precioManual: 325600.0 }, { descripcion: 'Tubo de 4" SCH 40 316SS 4300 mm', cantidad: 0.75, precioManual: 1752000.0 }, { descripcion: 'Maquinado de eje tubular de 4"', cantidad: 1.0, precioManual: 1680000.0 } ] },
    { id: 418, categoria: 'EJE_TUBULAR', codigo: 'EJBC220IS', descripcion: 'Eje tubular 4" 2200 mm 316SS', precio: 3319600.0, bom: [ { descripcion: 'Brida ciega de 4" 316SS', cantidad: 1.0, precioManual: 325600.0 }, { descripcion: 'Tubo de 4" SCH 40 316SS 2200 mm', cantidad: 0.75, precioManual: 1752000.0 }, { descripcion: 'Maquinado de eje tubular de 4"', cantidad: 1.0, precioManual: 1680000.0 } ] },
    { id: 419, categoria: 'EJE_TUBULAR', codigo: 'EJBC340IS', descripcion: 'Eje tubular 4" 3400 mm 316SS', precio: 3319600.0, bom: [ { descripcion: 'Brida ciega de 4" 316SS', cantidad: 1.0, precioManual: 325600.0 }, { descripcion: 'Tubo de 4" SCH 40 316SS 3400 mm', cantidad: 0.75, precioManual: 1752000.0 }, { descripcion: 'Maquinado de eje tubular de 4"', cantidad: 1.0, precioManual: 1680000.0 } ] },
    { id: 420, categoria: 'EJE_TUBULAR', codigo: 'EJBC430IS', descripcion: 'Eje tubular 4" 4300 mm 316SS', precio: 3757600.0, bom: [ { descripcion: 'Brida ciega de 4" 316SS', cantidad: 1.0, precioManual: 325600.0 }, { descripcion: 'Tubo de 4" SCH 40 316SS 4300 mm', cantidad: 1.0, precioManual: 1752000.0 }, { descripcion: 'Maquinado de eje tubular de 4"', cantidad: 1.0, precioManual: 1680000.0 } ] },
    { id: 421, categoria: 'EJE_TUBULAR', codigo: 'EJBC300KS', descripcion: 'Eje tubular 8" 3000 mm 316SS', precio: 8750500.0, bom: [ { descripcion: 'Brida ciega de 8" 316SS', cantidad: 1.0, precioManual: 480000.0 }, { descripcion: 'Tubo de 8" SCH 40 316SS 3000 mm', cantidad: 1.0, precioManual: 4770500.0 }, { descripcion: 'Maquinado de eje tubular de 8"', cantidad: 1.0, precioManual: 3500000.0 } ] },
    { id: 422, categoria: 'EJE_TUBULAR', codigo: 'EJBC440KS', descripcion: 'Eje tubular 8" 4400 mm 316SS', precio: 8750500.0, bom: [ { descripcion: 'Brida ciega de 8" 316SS', cantidad: 1.0, precioManual: 480000.0 }, { descripcion: 'Tubo de 8" SCH 40 316SS  4400 mm', cantidad: 1.0, precioManual: 4770500.0 }, { descripcion: 'Maquinado de eje tubular de 8"', cantidad: 1.0, precioManual: 3500000.0 } ] },
    { id: 423, categoria: 'EJE_TUBULAR', codigo: 'EJBC830KR', descripcion: 'Eje tubular 8" 8300 mm A36', precio: 8445573.333333334, bom: [ { descripcion: 'Brida ciega de 8" A36', cantidad: 3.0, precioManual: 83333.33333333333 }, { descripcion: 'Tubo de 8" SCH 40 A36 8300 mm', cantidad: 2.0, precioManual: 597786.6666666666 }, { descripcion: 'Maquinado de eje tubular de 8" 3 BRIDAS', cantidad: 1.0, precioManual: 7000000.0 } ] },
    { id: 424, categoria: 'EJE_TUBULAR', codigo: 'EJBC370IS', descripcion: 'Eje tubular 4" 3700 mm 316SS', precio: 3319600.0, bom: [ { descripcion: 'Brida ciega de 4" 316SS', cantidad: 1.0, precioManual: 325600.0 }, { descripcion: 'Tubo de 4" SCH 40 316SS 3700 mm', cantidad: 0.75, precioManual: 1752000.0 }, { descripcion: 'Maquinado de eje tubular de 4"', cantidad: 1.0, precioManual: 1680000.0 } ] },
    { id: 425, categoria: 'PLETINAS', codigo: 'PL-250-018-130', descripcion: 'Pletina cuadrada de 250 mm * 1/8" A36 GALVANIZADO', precio: 130000.0, bom: [] },
    { id: 426, categoria: 'PLETINAS', codigo: 'PL-210-018-110', descripcion: 'Pletina cuadrada de 210 mm * 1/8" A36 GALVANIZADO', precio: 68000.0, bom: [] },
    { id: 427, categoria: 'PLETINAS', codigo: 'PL-350-018-230', descripcion: 'Pletina cuadrada de 350 mm * 1/8" A36 GALVANIZADO', precio: 115000.0, bom: [] },
    { id: 428, categoria: 'PLETINAS', codigo: 'PL-150-025-70', descripcion: 'Pletina cuadrada de 150 mm * 1/4" A36 GALVANIZADO', precio: 80000.0, bom: [] },
    { id: 429, categoria: 'PLETINAS', codigo: 'PL-170-025-80', descripcion: 'Pletina cuadrada de 170 mm * 1/4" A36 GALVANIZADO', precio: 90000.0, bom: [] },
    { id: 430, categoria: 'PLETINAS', codigo: 'PL-210-025-110', descripcion: 'Pletina cuadrada de 210 mm * 1/4" A36 GALVANIZADO', precio: 96000.0, bom: [] },
    { id: 431, categoria: 'PLETINAS', codigo: 'PL-210-516-110', descripcion: 'Pletina cuadrada de 210 mm * 5/16" A36 GALVANIZADO', precio: 88000.0, bom: [] },
    { id: 432, categoria: 'PLETINAS', codigo: 'PL-250-025-130', descripcion: 'Pletina cuadrada de 250 mm * 1/4" A36 GALVANIZADO', precio: 100000.0, bom: [] },
    { id: 433, categoria: 'PLETINAS', codigo: 'PL-250-516-130', descripcion: 'Pletina cuadrada de 250 mm * 5/16" A36 GALVANIZADO', precio: 160000.0, bom: [] },
    { id: 434, categoria: 'PLETINAS', codigo: 'PL-300-025-80', descripcion: 'Pletina cuadrada de 300 mm * 1/4" A36 GALVANIZADO', precio: 110000.0, bom: [] },
    { id: 435, categoria: 'PLETINAS', codigo: 'PL-300-516-180', descripcion: 'Pletina cuadrada de 300 mm * 1/4" A36 GALVANIZADO', precio: 133000.0, bom: [] },
    { id: 436, categoria: 'PLETINAS', codigo: 'PL-350-516-230', descripcion: 'Pletina cuadrada de 350 mm * 1/4" A36 GALVANIZADO', precio: 133000.0, bom: [] },
    { id: 437, categoria: 'PLETINAS', codigo: 'PL-350-038-230', descripcion: 'Pletina cuadrada de 350 mm * 3/8" A36 GALVANIZADO', precio: 160000.0, bom: [] },
    { id: 438, categoria: 'PLETINAS', codigo: 'PL-400-038-250', descripcion: 'Pletina cuadrada de 400 mm * 3/8" A36 GALVANIZADO', precio: 200000.0, bom: [] },
    { id: 439, categoria: 'PLETINAS', codigo: 'PL-500-075-350', descripcion: 'Pletina cuadrada de 500 mm * 3/4" A36 GALVANIZADO', precio: 295000.0, bom: [] },
    { id: 440, categoria: 'PLETINAS', codigo: 'PL-600-075-450', descripcion: 'Pletina cuadrada de 600 mm * 3/4" A36 GALVANIZADO', precio: 350000.0, bom: [] },
    { id: 441, categoria: 'PLETINAS', codigo: 'PL-600-100-450', descripcion: 'Pletina cuadrada de 600 mm * 1" A36 GALVANIZADO', precio: 390000.0, bom: [] },
    { id: 442, categoria: 'PLETINAS', codigo: 'PL-600-200-450', descripcion: 'Pletina cuadrada de 600 mm * 2" A36 GALVANIZADO', precio: 580000.0, bom: [] },
    { id: 443, categoria: 'MOTOREDUCTOR', codigo: 'RF07DRS71S4', descripcion: '-', precio: 1155000.0, bom: [] },
    { id: 444, categoria: 'MOTOREDUCTOR', codigo: 'RF17DRS63L4', descripcion: '-', precio: 1152000.0, bom: [] },
    { id: 445, categoria: 'MOTOREDUCTOR', codigo: 'RF17DRS71S4', descripcion: '-', precio: 1200000.0, bom: [] },
    { id: 446, categoria: 'MOTOREDUCTOR', codigo: 'RF17DRS71M4', descripcion: '-', precio: 1300000.0, bom: [] },
    { id: 447, categoria: 'MOTOREDUCTOR', codigo: 'RF17DRS80S4', descripcion: '-', precio: 1416000.0, bom: [] },
    { id: 448, categoria: 'MOTOREDUCTOR', codigo: 'RF27DRS63L4', descripcion: '-', precio: 1215000.0, bom: [] },
    { id: 449, categoria: 'MOTOREDUCTOR', codigo: 'RF27DRS71S4', descripcion: '-', precio: 1274900.0, bom: [] },
    { id: 450, categoria: 'MOTOREDUCTOR', codigo: 'RF27DRS71M4', descripcion: '-', precio: 1350000.0, bom: [] },
    { id: 451, categoria: 'MOTOREDUCTOR', codigo: 'RF27DRS80S4', descripcion: '-', precio: 1492202.8, bom: [] },
    { id: 452, categoria: 'MOTOREDUCTOR', codigo: 'RF27DRS80M4', descripcion: '-', precio: 1620000.0, bom: [] },
    { id: 453, categoria: 'MOTOREDUCTOR', codigo: 'RF27DRS90M4', descripcion: '-', precio: 1688526.0, bom: [] },
    { id: 454, categoria: 'MOTOREDUCTOR', codigo: 'RF37DRS63L4', descripcion: '-', precio: 1300000.0, bom: [] },
    { id: 455, categoria: 'MOTOREDUCTOR', codigo: 'RF37DRS71S4', descripcion: '-', precio: 1340000.0, bom: [] },
    { id: 456, categoria: 'MOTOREDUCTOR', codigo: 'RF37DRS71M4', descripcion: '-', precio: 1430000.0, bom: [] },
    { id: 457, categoria: 'MOTOREDUCTOR', codigo: 'RF37DRS80S4', descripcion: '-', precio: 1560000.0, bom: [] },
    { id: 458, categoria: 'MOTOREDUCTOR', codigo: 'RF37DRS80M4', descripcion: '-', precio: 1690000.0, bom: [] },
    { id: 459, categoria: 'MOTOREDUCTOR', codigo: 'RF37DRS90M4', descripcion: '-', precio: 1710000.0, bom: [] },
    { id: 460, categoria: 'MOTOREDUCTOR', codigo: 'RF37DRS90L4', descripcion: '-', precio: 1850000.0, bom: [] },
    { id: 461, categoria: 'MOTOREDUCTOR', codigo: 'RF47DRS71S4', descripcion: '-', precio: 1540000.0, bom: [] },
    { id: 462, categoria: 'MOTOREDUCTOR', codigo: 'RF47DRS71M4', descripcion: '-', precio: 1605000.0, bom: [] },
    { id: 463, categoria: 'MOTOREDUCTOR', codigo: 'RF47DRS80S4', descripcion: '-', precio: 1730000.0, bom: [] },
    { id: 464, categoria: 'MOTOREDUCTOR', codigo: 'RF47DRS80M4', descripcion: '-', precio: 1882100.0000000002, bom: [] },
    { id: 465, categoria: 'MOTOREDUCTOR', codigo: 'RF47DRS90M4', descripcion: '-', precio: 1993000.0, bom: [] },
    { id: 466, categoria: 'MOTOREDUCTOR', codigo: 'RF47DRS90L4', descripcion: '-', precio: 1893000.0, bom: [] },
    { id: 467, categoria: 'MOTOREDUCTOR', codigo: 'RF47DRS100L4', descripcion: '-', precio: 2270000.0, bom: [] },
    { id: 468, categoria: 'MOTOREDUCTOR', codigo: 'RF57DRS63L4', descripcion: '-', precio: 1515000.0, bom: [] },
    { id: 469, categoria: 'MOTOREDUCTOR', codigo: 'RF57DRS71S4', descripcion: '-', precio: 1562652.0, bom: [] },
    { id: 470, categoria: 'MOTOREDUCTOR', codigo: 'RF57DRS71M4', descripcion: '-', precio: 1650000.0, bom: [] },
    { id: 471, categoria: 'MOTOREDUCTOR', codigo: 'RF57DRS80S4', descripcion: '-', precio: 1800000.0, bom: [] },
    { id: 472, categoria: 'MOTOREDUCTOR', codigo: 'RF57DRS80M4', descripcion: '-', precio: 1915000.0, bom: [] },
    { id: 473, categoria: 'MOTOREDUCTOR', codigo: 'RF57DRS90M4', descripcion: '-', precio: 1986000.0, bom: [] },
    { id: 474, categoria: 'MOTOREDUCTOR', codigo: 'RF57DRS90L4', descripcion: '-', precio: 2052000.0, bom: [] },
    { id: 475, categoria: 'MOTOREDUCTOR', codigo: 'RF57DRS100M4', descripcion: '-', precio: 2122000.0, bom: [] },
    { id: 476, categoria: 'MOTOREDUCTOR', codigo: 'RF57DRS100L4', descripcion: '-', precio: 2350000.0, bom: [] },
    { id: 477, categoria: 'MOTOREDUCTOR', codigo: 'RF57DRS132M4', descripcion: '-', precio: 4370000.0, bom: [] },
    { id: 478, categoria: 'MOTOREDUCTOR', codigo: 'RF67DRS71S4', descripcion: '-', precio: 2140000.0, bom: [] },
    { id: 479, categoria: 'MOTOREDUCTOR', codigo: 'RF67DRS71M4', descripcion: '-', precio: 2250000.0, bom: [] },
    { id: 480, categoria: 'MOTOREDUCTOR', codigo: 'RF67DRS80M4', descripcion: '-', precio: 2490000.0, bom: [] },
    { id: 481, categoria: 'MOTOREDUCTOR', codigo: 'RF67DRS90M4', descripcion: '-', precio: 2560000.0, bom: [] },
    { id: 482, categoria: 'MOTOREDUCTOR', codigo: 'RF67DRS90L4', descripcion: '-', precio: 2650000.0, bom: [] },
    { id: 483, categoria: 'MOTOREDUCTOR', codigo: 'RF67DRS100M4', descripcion: '-', precio: 2486000.0, bom: [] },
    { id: 484, categoria: 'MOTOREDUCTOR', codigo: 'RF67DRS100L4', descripcion: '-', precio: 2800000.0, bom: [] },
    { id: 485, categoria: 'MOTOREDUCTOR', codigo: 'RF67DRS112M4', descripcion: '-', precio: 2800000.0, bom: [] },
    { id: 486, categoria: 'MOTOREDUCTOR', codigo: 'RF67DRS132S4', descripcion: '-', precio: 3060000.0, bom: [] },
    { id: 487, categoria: 'MOTOREDUCTOR', codigo: 'RF77DRS71S4', descripcion: '-', precio: 2570000.0, bom: [] },
    { id: 488, categoria: 'MOTOREDUCTOR', codigo: 'RF77DRS71M4', descripcion: '-', precio: 2660000.0, bom: [] },
    { id: 489, categoria: 'MOTOREDUCTOR', codigo: 'RF77DRS80S4', descripcion: '-', precio: 2787000.0, bom: [] },
    { id: 490, categoria: 'MOTOREDUCTOR', codigo: 'RF77DRS80M4', descripcion: '-', precio: 2950000.0, bom: [] },
    { id: 491, categoria: 'MOTOREDUCTOR', codigo: 'RF77DRS90M4', descripcion: '-', precio: 3000000.0, bom: [] },
    { id: 492, categoria: 'MOTOREDUCTOR', codigo: 'RF77DRS90L4', descripcion: '-', precio: 3065000.0, bom: [] },
    { id: 493, categoria: 'MOTOREDUCTOR', codigo: 'RF77DRS100L4', descripcion: '-', precio: 2870000.0, bom: [] },
    { id: 494, categoria: 'MOTOREDUCTOR', codigo: 'RF77DRS100M4', descripcion: '-', precio: 3150000.0, bom: [] },
    { id: 495, categoria: 'MOTOREDUCTOR', codigo: 'RF77DRS132S4', descripcion: '-', precio: 3530000.0, bom: [] },
    { id: 496, categoria: 'MOTOREDUCTOR', codigo: 'RF77DRS132M4', descripcion: '-', precio: 5200000.0, bom: [] },
    { id: 497, categoria: 'MOTOREDUCTOR', codigo: 'RF87DRN132S4', descripcion: 'RF87DRN132S4', precio: 9773924.0, bom: [] },
    { id: 498, categoria: 'MOTOREDUCTOR', codigo: 'RF87DRS80S4', descripcion: '-', precio: 3750000.0, bom: [] },
    { id: 499, categoria: 'MOTOREDUCTOR', codigo: 'RF87DRS80M4', descripcion: '-', precio: 3900000.0, bom: [] },
    { id: 500, categoria: 'MOTOREDUCTOR', codigo: 'RF87DRS90M4', descripcion: '-', precio: 3970000.0, bom: [] },
    { id: 501, categoria: 'MOTOREDUCTOR', codigo: 'RF87DRS100M4', descripcion: '-', precio: 4102000.0, bom: [] },
    { id: 502, categoria: 'MOTOREDUCTOR', codigo: 'RF87DRS100L4', descripcion: '-', precio: 4100000.0, bom: [] },
    { id: 503, categoria: 'MOTOREDUCTOR', codigo: 'RF87DRS112M4', descripcion: '-', precio: 4415000.0, bom: [] },
    { id: 504, categoria: 'MOTOREDUCTOR', codigo: 'RF87DRS132S4', descripcion: '-', precio: 4680000.0, bom: [] },
    { id: 505, categoria: 'MOTOREDUCTOR', codigo: 'RF87DRS132M4', descripcion: '-', precio: 6300000.0, bom: [] },
    { id: 506, categoria: 'MOTOREDUCTOR', codigo: 'RF87DRS160L4', descripcion: '-', precio: 6780000.0, bom: [] },
    { id: 507, categoria: 'MOTOREDUCTOR', codigo: 'RF87DRS160M4', descripcion: '-', precio: 6890000.0, bom: [] },
    { id: 508, categoria: 'MOTOREDUCTOR', codigo: 'RF97DRS80M4', descripcion: '-', precio: 5367000.0, bom: [] },
    { id: 509, categoria: 'MOTOREDUCTOR', codigo: 'RF97DRS90M4', descripcion: '-', precio: 5450000.0, bom: [] },
    { id: 510, categoria: 'MOTOREDUCTOR', codigo: 'RF97DRS100M4', descripcion: '-', precio: 5600000.0, bom: [] },
    { id: 511, categoria: 'MOTOREDUCTOR', codigo: 'RF97DRS100L4', descripcion: '-', precio: 5779200.0, bom: [] },
    { id: 512, categoria: 'MOTOREDUCTOR', codigo: 'RF97DRS132S4', descripcion: '-', precio: 6200000.0, bom: [] },
    { id: 513, categoria: 'MOTOREDUCTOR', codigo: 'RF97DRS132M4', descripcion: '-', precio: 7800000.0, bom: [] },
    { id: 514, categoria: 'MOTOREDUCTOR', codigo: 'RF97DRS160S4', descripcion: '-', precio: 7900000.0, bom: [] },
    { id: 515, categoria: 'MOTOREDUCTOR', codigo: 'RF97DRS160M4', descripcion: '-', precio: 8220000.0, bom: [] },
    { id: 516, categoria: 'MOTOREDUCTOR', codigo: 'RF107DRS112M4', descripcion: '-', precio: 8520000.0, bom: [] },
    { id: 517, categoria: 'MOTOREDUCTOR', codigo: 'RF107DRS132M4', descripcion: '-', precio: 10420000.0, bom: [] },
    { id: 518, categoria: 'MOTOREDUCTOR', codigo: 'RF107DRS160S4', descripcion: '-', precio: 10550000.0, bom: [] },
    { id: 519, categoria: 'MOTOREDUCTOR', codigo: 'RF107DRS160M4', descripcion: '-', precio: 10860000.0, bom: [] },
    { id: 520, categoria: 'MOTOREDUCTOR', codigo: 'RF107DRS180S4', descripcion: '-', precio: 10300000.0, bom: [] },
    { id: 521, categoria: 'MOTOREDUCTOR', codigo: 'RF137DRS132S4', descripcion: '-', precio: 10770000.0, bom: [] },
    { id: 522, categoria: 'MOTOREDUCTOR', codigo: 'RF137DRS132M4', descripcion: '-', precio: 13500000.0, bom: [] },
    { id: 523, categoria: 'MOTOREDUCTOR', codigo: 'RF137DRS160M4', descripcion: '-', precio: 14000000.0, bom: [] },
    { id: 524, categoria: 'MOTOREDUCTOR', codigo: 'RF137DRS180L4', descripcion: '-', precio: 14545000.0, bom: [] },
    { id: 525, categoria: 'MOTOREDUCTOR', codigo: 'RF167DRS180S4', descripcion: '-', precio: 26550000.0, bom: [] },
    { id: 526, categoria: 'MOTOREDUCTOR', codigo: 'FAF47DRS80S4', descripcion: '-', precio: 2400000.0, bom: [] },
    { id: 527, categoria: 'MOTOREDUCTOR', codigo: 'FAF57DRS80S4', descripcion: '-', precio: 2700000.0, bom: [] },
    { id: 528, categoria: 'MOTOREDUCTOR', codigo: 'FAF67DRS132S4', descripcion: '-', precio: 3650000.0, bom: [] },
    { id: 529, categoria: 'MOTOREDUCTOR', codigo: 'FAF67DRS112M4', descripcion: '-', precio: 3360000.0, bom: [] },
    { id: 530, categoria: 'MOTOREDUCTOR', codigo: 'FAF77DRS100M4', descripcion: '-', precio: 4500000.0, bom: [] },
    { id: 531, categoria: 'MOTOREDUCTOR', codigo: 'FAF77DRS112M4', descripcion: '-', precio: 5300000.0, bom: [] },
    { id: 532, categoria: 'MOTOREDUCTOR', codigo: 'FAF87DRS132M4', descripcion: '-', precio: 6728000.0, bom: [] },
    { id: 533, categoria: 'MOTOREDUCTOR', codigo: 'FAF97DRS160M4', descripcion: '-', precio: 11860000.0, bom: [] },
    { id: 534, categoria: 'MOTOREDUCTOR', codigo: 'FAF97DRS180S4', descripcion: '-', precio: 13200000.0, bom: [] },
    { id: 535, categoria: 'MOTOREDUCTOR', codigo: 'FAF127DRS180L4', descripcion: '-', precio: 21450000.0, bom: [] },
    { id: 536, categoria: 'MOTOREDUCTOR', codigo: 'SK12-90L/4', descripcion: '-', precio: 1259874.0, bom: [] },
    { id: 537, categoria: 'MOTOREDUCTOR', codigo: 'SK1SMI40', descripcion: '-', precio: 800000.0, bom: [] },
    { id: 538, categoria: 'MOTOREDUCTOR', codigo: 'SK1SMI31', descripcion: '-', precio: 800000.0, bom: [] },
    { id: 539, categoria: 'MOTOREDUCTOR', codigo: 'SK1SMI50', descripcion: '-', precio: 950000.0, bom: [] },
    { id: 540, categoria: 'MOTOREDUCTOR', codigo: 'SK1SMI63', descripcion: '-', precio: 1400000.0, bom: [] },
    { id: 541, categoria: 'MOTOREDUCTOR', codigo: 'SK1SMI75', descripcion: '-', precio: 1800000.0, bom: [] },
    { id: 542, categoria: 'MOTOREDUCTOR', codigo: 'SK0721IEC71SK71S4', descripcion: '-', precio: 850000.0, bom: [] },
    { id: 543, categoria: 'MOTOREDUCTOR', codigo: 'SK1721IEC80SK80S4', descripcion: '-', precio: 1100000.0, bom: [] },
    { id: 544, categoria: 'MOTOREDUCTOR', codigo: 'SK5721IEC90SK90S4', descripcion: '-', precio: 1400000.0, bom: [] },
    { id: 545, categoria: 'MOTOREDUCTOR', codigo: 'SK5721IEC90SK90L4', descripcion: '-', precio: 1410000.0, bom: [] },
    { id: 546, categoria: 'MOTOREDUCTOR', codigo: 'SK3721IEC71SK71L4', descripcion: '-', precio: 1040000.0, bom: [] },
    { id: 547, categoria: 'MOTOREDUCTOR', codigo: 'SK7721IEC100SK100LA4', descripcion: '-', precio: 2260000.0, bom: [] },
    { id: 548, categoria: 'MOTOREDUCTOR', codigo: 'SK8721IEC132SK132S4', descripcion: '-', precio: 4900000.0, bom: [] },
    { id: 549, categoria: 'MOTOREDUCTOR', codigo: 'SF37DRS71S4', descripcion: '-', precio: 950000.0, bom: [] },
    { id: 550, categoria: 'MOTOREDUCTOR', codigo: 'SK2282AF VL', descripcion: '-', precio: 2600000.0, bom: [] },
    { id: 551, categoria: 'PERNOS', codigo: 'PERNOS AG PEQUEÑO', descripcion: 'PERNOS PARA AGITADOR PEQUEÑO (1 PROPELA EJES DE HASTA 2")', precio: 50000.0, bom: [] },
    { id: 552, categoria: 'PERNOS', codigo: 'PERNOS AG MEDIANO', descripcion: 'PERNOS PARA AGITADOR MEDIANO (2 PROPELAS EJES DE HASTA 4")', precio: 80000.0, bom: [] },
    { id: 553, categoria: 'PERNOS', codigo: 'PERNOS AG GRANDE', descripcion: 'PERNOS PARA AGITADOR GRANDE (3 PROPELAS EJES HASTA 8")', precio: 120000.0, bom: [] },
    { id: 554, categoria: 'PLACA', codigo: 'PLACAS AG.', descripcion: 'PLACAS DE IDENTIFICACIÓN Y SENTIDO DE GIRO', precio: 50000.0, bom: [] },
  ];

  let _parts = [];
  let _fileHandle = null; // FileSystemFileHandle (File System Access API)
  let _lastSyncedText = null; // last content we read/wrote, for conflict detection

  function _persist() {
    try { localStorage.setItem(KEY, JSON.stringify(_parts)); } catch (_) {}
  }

  /* ── File System Access API write ── */
  async function _writeFile() {
    if (!_fileHandle) return;
    try {
      const ok = await NFS_HANDLES.ensurePermission(_fileHandle);
      if (!ok) { _fileHandle = null; if (typeof _costPartsUpdateFileStatus === 'function') _costPartsUpdateFileStatus(); return; }

      const check = await NFS_HANDLES.checkConflict(_fileHandle, _lastSyncedText);
      if (!check.proceed) {
        // Another user/computer changed the file: adopt their version instead of overwriting it.
        try {
          const parsed = check.externalText.trim() ? JSON.parse(check.externalText) : [];
          if (Array.isArray(parsed)) {
            _parts = parsed.map((x, i) => ({
              id: Number(x.id) || (i + 1),
              categoria: String(x.categoria || '').trim().toUpperCase(),
              codigo: String(x.codigo || '').trim(),
              descripcion: String(x.descripcion || '').trim(),
              precio: Number(x.precio) || 0,
              bom: Array.isArray(x.bom) ? x.bom.map(_normalizeBomItem) : [],
            }));
          }
        } catch (_) { /* keep current in-memory data if the external file is invalid */ }
        _lastSyncedText = check.externalText;
        _persist();
        if (typeof _renderCostPartsTable === 'function') _renderCostPartsTable();
        if (typeof _costPartsUpdateFileStatus === 'function') _costPartsUpdateFileStatus();
        return;
      }

      const text = JSON.stringify(_parts, null, 2);
      const writable = await _fileHandle.createWritable();
      await writable.write(text);
      await writable.close();
      _lastSyncedText = text;
      if (typeof _costPartsFlashSaved === 'function') _costPartsFlashSaved();
    } catch (_) {
      _fileHandle = null;
      if (typeof _costPartsUpdateFileStatus === 'function') _costPartsUpdateFileStatus();
    }
  }

  /* Called after every data mutation */
  function _afterMutate() {
    _persist();
    _writeFile(); // async fire-and-forget
  }

  function _load() {
    try {
      const raw = localStorage.getItem(KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      if (Array.isArray(parsed) && parsed.length) {
        _parts = parsed;
        return;
      }
    } catch (_) {}
    _parts = JSON.parse(JSON.stringify(DEFAULT_PARTS));
    _persist();
  }

  function _nextId() {
    return _parts.reduce((m, p) => Math.max(m, Number(p.id) || 0), 0) + 1;
  }

  function _norm(s) {
    return String(s || '').trim().toUpperCase();
  }

  return {
    load: _load,
    getAll() { return [..._parts]; },
    getCategories() {
      const present = new Set(_parts.map(p => _norm(p.categoria)));
      return NFS_COST_CATEGORIES.map(c => c.code).filter(c => present.has(c));
    },
    getByCategory(categoria) {
      const c = _norm(categoria);
      return _parts.filter(p => _norm(p.categoria) === c);
    },
    findByCode(codigo) {
      const c = _norm(codigo);
      return _parts.find(p => _norm(p.codigo) === c) || null;
    },
    findInCategory(categoria, codigo) {
      const cat = _norm(categoria);
      const cod = _norm(codigo);
      return _parts.find(p => _norm(p.categoria) === cat && _norm(p.codigo) === cod) || null;
    },
    add(part) {
      const p = {
        id: _nextId(),
        categoria: String(part.categoria || '').trim().toUpperCase(),
        codigo: String(part.codigo || '').trim(),
        descripcion: String(part.descripcion || '').trim(),
        precio: Number(part.precio) || 0,
        bom: Array.isArray(part.bom) ? part.bom.map(_normalizeBomItem) : [],
      };
      _parts.push(p);
      _afterMutate();
      return p;
    },
    update(id, patch) {
      const p = _parts.find(x => Number(x.id) === Number(id));
      if (!p) return false;
      p.categoria = String(patch.categoria ?? p.categoria).trim().toUpperCase();
      p.codigo = String(patch.codigo ?? p.codigo).trim();
      p.descripcion = String(patch.descripcion ?? p.descripcion).trim();
      p.precio = Number(patch.precio ?? p.precio) || 0;
      if (patch.bom !== undefined) p.bom = Array.isArray(patch.bom) ? patch.bom.map(_normalizeBomItem) : [];
      _afterMutate();
      return true;
    },
    setBom(id, bomItems) {
      const p = _parts.find(x => Number(x.id) === Number(id));
      if (!p) return false;
      p.bom = Array.isArray(bomItems) ? bomItems.map(_normalizeBomItem) : [];
      p.precio = _computeBomTotal(p.bom) || p.precio;
      _afterMutate();
      return true;
    },
    recalcFromMaterials() {
      let changed = false;
      _parts.forEach(p => {
        if (Array.isArray(p.bom) && p.bom.length) {
          const total = _computeBomTotal(p.bom);
          if (total && total !== p.precio) { p.precio = total; changed = true; }
        }
      });
      if (changed) _afterMutate();
      return changed;
    },
    remove(id) {
      _parts = _parts.filter(x => Number(x.id) !== Number(id));
      _afterMutate();
    },
    reset() {
      _parts = JSON.parse(JSON.stringify(DEFAULT_PARTS));
      _afterMutate();
    },
    exportJSON() {
      return JSON.stringify(_parts, null, 2);
    },
    importJSON(text) {
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed)) throw new Error('Formato inválido.');
      _parts = parsed.map((x, i) => ({
        id: Number(x.id) || (i + 1),
        categoria: String(x.categoria || '').trim().toUpperCase(),
        codigo: String(x.codigo || '').trim(),
        descripcion: String(x.descripcion || '').trim(),
        precio: Number(x.precio) || 0,
        bom: Array.isArray(x.bom) ? x.bom.map(_normalizeBomItem) : [],
      }));
      _afterMutate();
    },
    setFileHandle(h) { _fileHandle = h; },
    getFileHandle() { return _fileHandle; },
    handleKey: HANDLE_KEY,
    markSynced(text) { _lastSyncedText = text; },
  };
})();

/* Un ítem de lista de materiales: referencia a NFS_MATERIALS (materialId) con
   cantidad, o una línea manual (materialId null) con precioManual propio. */
function _normalizeBomItem(raw, i) {
  const x = raw || {};
  return {
    id: Number(x.id) || (i != null ? i + 1 : Date.now() + Math.random()),
    materialId: x.materialId != null && x.materialId !== '' ? Number(x.materialId) : null,
    descripcion: String(x.descripcion || '').trim(),
    cantidad: Number(x.cantidad) || 0,
    precioManual: Number(x.precioManual) || 0,
  };
}

/* Resuelve el precio unitario vigente de un ítem BOM (desde NFS_MATERIALS si
   aplica, o el precio manual para líneas de servicio sin material asociado). */
function _resolveBomUnitPrice(item) {
  if (item.materialId != null && typeof NFS_MATERIALS !== 'undefined') {
    const m = NFS_MATERIALS.findById(item.materialId);
    if (m) return Number(m.valorUnitario) || 0;
  }
  return Number(item.precioManual) || 0;
}

function _computeBomTotal(bom) {
  if (!Array.isArray(bom) || !bom.length) return 0;
  return bom.reduce((sum, it) => sum + _resolveBomUnitPrice(it) * (Number(it.cantidad) || 0), 0);
}

/* Called when the materials master list changes, so part prices with a BOM stay in sync. */
function recalcCostPartsFromMaterials() {
  const changed = NFS_COSTEO_DB.recalcFromMaterials();
  if (changed) {
    if (document.getElementById('costPartsTableBody')) _renderCostPartsTable();
  }
  return changed;
}

const CATALOG_CATEGORIES = NFS_COST_CATEGORIES.filter(c => c.code !== 'OTROS' && c.code !== 'NO_APLICA');

function _populateCategorySelect(sel, selected) {
  if (!sel) return;
  sel.innerHTML = CATALOG_CATEGORIES.map(c => `<option value="${c.code}">${c.label}</option>`).join('');
  if ([...sel.options].some(o => o.value === selected)) sel.value = selected;
}

function openCostPartsModal() {
  _renderCostPartsTable();
  _populateCategorySelect(document.getElementById('cp_new_categoria'));
  _costPartsUpdateFileStatus();
  document.getElementById('costPartsModal').classList.remove('hidden');
}

/* =====================================================
   File System Access API – connect cost parts file
   ===================================================== */

async function costPartsConnectFile() {
  if (!window.showOpenFilePicker) {
    alert('Tu navegador no soporta escritura directa a archivos (File System Access API).\n\nUsa "Exportar"/"Importar". Chrome/Edge 86+ soportan esta función.');
    return;
  }
  try {
    const [handle] = await window.showOpenFilePicker({
      id: 'nfs-costparts',
      types: [{ description: 'Base de partes de costeo NFS (JSON)', accept: { 'application/json': ['.json'] } }],
      multiple: false,
    });
    const ok = await NFS_HANDLES.ensurePermission(handle);
    if (!ok) { alert('Se requiere permiso de escritura para vincular el archivo.'); return; }

    const file = await handle.getFile();
    const text = await file.text();
    if (text.trim()) {
      try { NFS_COSTEO_DB.importJSON(text); } catch (err) { alert('El archivo se vinculó, pero su contenido no es un JSON válido de partes de costeo (se conservan los datos actuales en memoria):\n' + err.message); }
    }
    NFS_COSTEO_DB.markSynced(text);

    NFS_COSTEO_DB.setFileHandle(handle);
    await NFS_HANDLES.save(NFS_COSTEO_DB.handleKey, handle);
    _renderCostPartsTable();
    _costPartsUpdateFileStatus();
  } catch (e) {
    if (e.name !== 'AbortError') alert('Error al conectar con el archivo:\n' + e.message);
  }
}

async function _costPartsTryAutoReconnect() {
  const handle = await NFS_HANDLES.load(NFS_COSTEO_DB.handleKey);
  if (!handle) return;
  const ok = await NFS_HANDLES.ensurePermission(handle);
  if (!ok) return;

  /* Read, validate and hydrate memory with the current disk content before
     marking the handle as synced (R-ARQ-02). */
  const text = await NFS_HANDLES.readText(handle);
  if (text.trim()) {
    try {
      NFS_COSTEO_DB.importJSON(text);
      _renderCostPartsTable();
    } catch (err) {
      alert('El archivo vinculado de Partes de costeo no es un JSON válido (se conservan los datos actuales en memoria):\n' + err.message);
    }
  }

  NFS_COSTEO_DB.setFileHandle(handle);
  NFS_COSTEO_DB.markSynced(text);
  _costPartsUpdateFileStatus();
}

function _costPartsUpdateFileStatus() {
  const el = document.getElementById('costPartsFileStatus');
  if (!el) return;
  const h = NFS_COSTEO_DB.getFileHandle();
  if (h) {
    el.className = 'db-file-status db-file-connected';
    el.innerHTML =
      '<span class="db-file-icon">🔗</span>' +
      'Vinculado a <strong>' + _escCP(h.name) + '</strong> – cambios guardados automáticamente en el archivo' +
      '<span id="costPartsSaveIndicator" class="db-save-indicator"></span>';
  } else {
    el.className = 'db-file-status db-file-disconnected';
    el.innerHTML =
      '<span class="db-file-icon">💾</span>' +
      'Cambios guardados en el navegador. ' +
      '<button class="btn-db-link" onclick="costPartsConnectFile()">Vincular archivo JSON…</button>' +
      ' para persistencia permanente.';
  }
  if (typeof _dbLinkRefreshGlobalBadge === 'function') _dbLinkRefreshGlobalBadge();
}

function _costPartsFlashSaved() {
  const el = document.getElementById('costPartsSaveIndicator');
  if (!el) return;
  el.textContent = ' ✓ guardado';
  el.style.opacity = '1';
  clearTimeout(el._hideTimer);
  el._hideTimer = setTimeout(() => { el.style.opacity = '0'; }, 2000);
}

document.addEventListener('DOMContentLoaded', _costPartsTryAutoReconnect);

function closeCostPartsModal() {
  document.getElementById('costPartsModal').classList.add('hidden');
  if (typeof refreshCosteoCatalogSelectors === 'function') refreshCosteoCatalogSelectors();
  if (typeof calculateCosteo === 'function') calculateCosteo();
}

function _renderCostPartsTable() {
  const tbody = document.getElementById('costPartsTableBody');
  if (!tbody) return;
  const rows = NFS_COSTEO_DB.getAll();
  tbody.innerHTML = '';
  rows.forEach(p => {
    const tr = document.createElement('tr');
    const hasBom = Array.isArray(p.bom) && p.bom.length;
    tr.innerHTML =
      `<td>${_escCP(p.categoria)}</td>` +
      `<td>${_escCP(p.codigo)}</td>` +
      `<td>${_escCP(p.descripcion)}</td>` +
      `<td>${_escCP(_fmtCOPCP(p.precio))}${hasBom ? ' <span class="bom-tag" title="Precio calculado desde su lista de materiales">⚙ BOM</span>' : ''}</td>` +
      `<td class="db-td-actions">` +
      `<button class="btn-db btn-db-bom" onclick="openPartBomModal(${p.id})" title="Lista de materiales y servicios">📋 BOM</button>` +
      `<button class="btn-db btn-db-edit" onclick="_editCostPart(${p.id},this)">✏ Editar</button>` +
      `<button class="btn-db btn-db-del" onclick="_deleteCostPart(${p.id})">🗑</button>` +
      `</td>`;
    tbody.appendChild(tr);
  });
}

function _editCostPart(id, btn) {
  const tr = btn.closest('tr');
  const p = NFS_COSTEO_DB.getAll().find(x => Number(x.id) === Number(id));
  if (!tr || !p) return;
  tr.innerHTML =
    `<td><select class="db-input" data-role="categoria"></select></td>` +
    `<td><input class="db-input" value="${_escCP(p.codigo)}" /></td>` +
    `<td><input class="db-input" value="${_escCP(p.descripcion)}" /></td>` +
    `<td><input class="db-input" type="number" step="1" min="0" value="${Number(p.precio) || 0}" /></td>` +
    `<td class="db-td-actions">` +
    `<button class="btn-db btn-db-save" onclick="_saveCostPart(${p.id},this)">✔ Guardar</button>` +
    `<button class="btn-db btn-db-cancel" onclick="_renderCostPartsTable()">✖</button>` +
    `</td>`;
  _populateCategorySelect(tr.querySelector('[data-role="categoria"]'), p.categoria);
}

function _saveCostPart(id, btn) {
  const tr = btn.closest('tr');
  const inputs = tr.querySelectorAll('input');
  const categoria = tr.querySelector('[data-role="categoria"]').value;
  const codigo = inputs[0].value;
  const descripcion = inputs[1].value;
  const precio = Number(inputs[2].value) || 0;
  if (!categoria.trim() || !codigo.trim()) {
    alert('Categoría y código son obligatorios.');
    return;
  }
  NFS_COSTEO_DB.update(id, { categoria, codigo, descripcion, precio });
  _renderCostPartsTable();
}

function _deleteCostPart(id) {
  if (!confirm('¿Eliminar esta parte del catálogo?')) return;
  NFS_COSTEO_DB.remove(id);
  _renderCostPartsTable();
}

function addCostPartRow() {
  const categoria = document.getElementById('cp_new_categoria').value.trim();
  const codigo = document.getElementById('cp_new_codigo').value.trim();
  const descripcion = document.getElementById('cp_new_desc').value.trim();
  const precio = Number(document.getElementById('cp_new_precio').value) || 0;
  if (!categoria || !codigo) {
    alert('Ingrese categoría y código.');
    return;
  }
  NFS_COSTEO_DB.add({ categoria, codigo, descripcion, precio });
  document.getElementById('cp_new_codigo').value = '';
  document.getElementById('cp_new_desc').value = '';
  document.getElementById('cp_new_precio').value = '';
  _renderCostPartsTable();
}

function resetCostParts() {
  if (!confirm('¿Restaurar catálogo de partes por defecto?')) return;
  NFS_COSTEO_DB.reset();
  _renderCostPartsTable();
}

function exportCostPartsJSON() {
  const blob = new Blob([NFS_COSTEO_DB.exportJSON()], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement('a'), { href: url, download: 'partes_costeo.json' });
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function importCostPartsJSON() {
  const input = Object.assign(document.createElement('input'), { type: 'file', accept: '.json,application/json' });
  input.onchange = async e => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      NFS_COSTEO_DB.importJSON(text);
      _renderCostPartsTable();
    } catch (err) {
      alert('No fue posible importar el archivo: ' + err.message);
    }
  };
  input.click();
}

async function importCostPartsFromExcel() {
  const input = Object.assign(document.createElement('input'), {
    type: 'file',
    accept: '.xlsx,.xlsm,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel',
  });

  input.onchange = async e => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    try {
      const XLSX = await _ensureXLSXCosteoLib();
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: 'array', cellNF: false });

      const sheetName = _findPPartesSheetName(wb.SheetNames);
      if (!sheetName) {
        alert('No se encontró una hoja compatible con "P. PARTES".');
        return;
      }

      const ws = wb.Sheets[sheetName];

      let parsed = _parseByNamedRanges(wb, ws, sheetName);
      let method = 'rangos con nombre (fiel a las categorías del archivo origen)';

      if (!parsed.length) {
        const rows = XLSX.utils.sheet_to_json(ws, { header: 1, raw: false, defval: '', blankrows: false });
        parsed = _parsePPartesRows(rows);
        method = 'encabezados de sección (modo de respaldo)';
      }

      if (!parsed.length) {
        alert('No se encontraron filas válidas para importar en la hoja ' + sheetName + '.');
        return;
      }

      if (!confirm(
        'Se importarán ' + parsed.length + ' partes desde la hoja ' + sheetName + '.\n' +
        'Método de lectura: ' + method + '.\n\n' +
        'Esto reemplazará el catálogo actual. ¿Desea continuar?'
      )) return;

      NFS_COSTEO_DB.importJSON(JSON.stringify(parsed));
      _renderCostPartsTable();

      if (typeof refreshCosteoCatalogSelectors === 'function') refreshCosteoCatalogSelectors();
      if (typeof calculateCosteo === 'function') calculateCosteo();

      alert('Importación completada: ' + parsed.length + ' partes cargadas (' + method + ').');
    } catch (err) {
      alert('No fue posible importar el archivo Excel: ' + err.message);
    }
  };

  input.click();
}

/* Robust parser: uses the workbook's defined names (e.g. PROPELAS, EJE_TUBULAR)
   which point to the exact row ranges per category in the base file, avoiding
   ambiguity from duplicated or inconsistent section headers in the raw text. */
function _parseByNamedRanges(wb, ws, sheetName) {
  const names = (wb.Workbook && wb.Workbook.Names) || [];
  if (!names.length) return [];

  const catalogCodes = new Set(CATALOG_CATEGORIES.map(c => c.code));
  const out = [];
  const seen = new Set();

  names.forEach(n => {
    const code = String(n.Name || '').trim().toUpperCase();
    if (!catalogCodes.has(code)) return;

    const ref = String(n.Ref || '');
    const m = ref.match(/\$?([A-Z]+)\$?(\d+)(?::\$?([A-Z]+)?\$?(\d+))?/);
    if (!m) return;
    if (!ref.includes(sheetName.replace(/'/g, '')) && !ref.includes(`'${sheetName}'`)) {
      // Defined name does not target this sheet; skip.
      if (!ref.toUpperCase().includes(sheetName.toUpperCase())) return;
    }

    const startRow = parseInt(m[2], 10);
    const endRow = m[4] ? parseInt(m[4], 10) : startRow;

    for (let r = startRow; r <= endRow; r++) {
      const codigo = String(_cellText(ws, 'A' + r) || '').trim();
      const precioRaw = _cellText(ws, 'B' + r);
      const descripcion = String(_cellText(ws, 'C' + r) || '').trim();

      if (!codigo) continue;
      const upper = codigo.toUpperCase();
      if (upper === 'COD' || upper === code) continue;

      const key = (code + '||' + upper);
      if (seen.has(key)) continue;
      seen.add(key);

      out.push({
        id: out.length + 1,
        categoria: code,
        codigo,
        descripcion,
        precio: _parsePriceCP(precioRaw),
      });
    }
  });

  return out;
}

function _cellText(ws, addr) {
  const cell = ws[addr];
  if (!cell) return '';
  return cell.w !== undefined ? cell.w : cell.v;
}

async function _ensureXLSXCosteoLib() {
  if (window.XLSX) return window.XLSX;
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js';
    script.async = true;
    script.onload = () => {
      if (window.XLSX) resolve(window.XLSX);
      else reject(new Error('No se pudo inicializar la librería XLSX.'));
    };
    script.onerror = () => reject(new Error('No se pudo cargar la librería XLSX.'));
    document.head.appendChild(script);
  });
}

function _findPPartesSheetName(names) {
  const norm = s => String(s || '').toUpperCase().replace(/\s+/g, ' ').trim();
  return names.find(n => norm(n) === 'P. PARTES')
    || names.find(n => norm(n).includes('P. PARTES'))
    || names.find(n => norm(n).includes('PARTES'))
    || null;
}

/* Fallback parser based on section header text (used only if the workbook
   has no usable defined names for the catalog categories). */
function _parsePPartesRows(rows) {
  const headerToCode = {
    'PROPELAS': 'PROPELAS',
    'ACOPLE DIRECTO': 'ACOPLE_DIRECTO',
    'ACOPLE BRIDADO': 'ACOPLE_BRIDADO',
    'EJE MACIZO': 'EJE_MACIZO',
    'EJE TUBULAR': 'EJE_TUBULAR',
    'PLETINAS': 'PLETINAS',
    'MOTOREDUCTOR': 'MOTOREDUCTOR',
    'PERNOS': 'PERNOS',
    'PLACA': 'PLACA',
  };

  let categoria = '';
  const out = [];
  const seen = new Set();

  for (const row of rows) {
    const a = String(row[0] ?? '').trim();
    const b = String(row[1] ?? '').trim();
    const c = String(row[2] ?? '').trim();

    if (!a && !b && !c) continue;

    const aUpper = a.toUpperCase();
    const bUpper = b.toUpperCase();

    // Category row, e.g. "PROPELAS" / "ACOPLE DIRECTO"
    if (a && !b && !c && aUpper !== 'COD' && headerToCode[aUpper]) {
      categoria = headerToCode[aUpper];
      continue;
    }

    // Header row under each category, e.g. COD / PRECIO / DESCRIPCION
    if (aUpper === 'COD' || bUpper === 'PRECIO') continue;

    // Data row: code + (price or description)
    if (!a || !categoria) continue;

    const codigo = a;
    const precio = _parsePriceCP(b);
    const descripcion = c;
    const key = (categoria + '||' + codigo).toUpperCase();
    if (seen.has(key)) continue;
    seen.add(key);

    out.push({
      id: out.length + 1,
      categoria,
      codigo,
      descripcion,
      precio,
    });
  }

  return out;
}

function _parsePriceCP(raw) {
  let s = String(raw ?? '').trim();
  if (!s) return 0;
  s = s.replace(/\s+/g, '');
  if (s.includes(',') && s.includes('.')) {
    if (s.lastIndexOf(',') > s.lastIndexOf('.')) {
      s = s.replace(/\./g, '').replace(',', '.');
    } else {
      s = s.replace(/,/g, '');
    }
  } else if (s.includes(',')) {
    s = s.replace(',', '.');
  }
  const n = Number(s);
  return Number.isFinite(n) ? n : 0;
}

function _escCP(v) {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function _fmtCOPCP(n) {
  return Number(n || 0).toLocaleString('es-CO', { maximumFractionDigits: 0 });
}

function _costPartsModalOverlayClick(e) {
  if (e.target === document.getElementById('costPartsModal')) closeCostPartsModal();
}

/* =====================================================
   BOM editor modal (lista de materiales/servicios por parte)
   ===================================================== */

let _bomCurrentPartId = null;
let _bomDraftItems = [];

function openPartBomModal(partId) {
  const p = NFS_COSTEO_DB.getAll().find(x => Number(x.id) === Number(partId));
  if (!p) return;
  _bomCurrentPartId = p.id;
  _bomDraftItems = (Array.isArray(p.bom) ? p.bom : []).map(it => ({ ...it }));
  document.getElementById('bomPartTitle').textContent = p.codigo + ' — ' + p.descripcion;
  _renderBomEditor();
  document.getElementById('partBomModal').classList.remove('hidden');
}

function closePartBomModal() {
  document.getElementById('partBomModal').classList.add('hidden');
  _bomCurrentPartId = null;
  _bomDraftItems = [];
}

function _partBomModalOverlayClick(e) {
  if (e.target === document.getElementById('partBomModal')) closePartBomModal();
}

function _bomMaterialOptions(selectedId) {
  const mats = (typeof NFS_MATERIALS !== 'undefined') ? NFS_MATERIALS.getAll() : [];
  const opts = ['<option value="">— Línea manual (sin material) —</option>'];
  mats.forEach(m => {
    const label = (m.categoria ? m.categoria + ' – ' : '') + m.nombre + ' (' + _fmtCOPCP(m.valorUnitario) + '/' + m.unidad + ')';
    opts.push(`<option value="${m.id}" ${Number(selectedId) === Number(m.id) ? 'selected' : ''}>${_escCP(label)}</option>`);
  });
  return opts.join('');
}

function _renderBomEditor() {
  const tbody = document.getElementById('bomTableBody');
  if (!tbody) return;
  tbody.innerHTML = '';
  let total = 0;
  _bomDraftItems.forEach((it, idx) => {
    const unit = _resolveBomUnitPrice(it);
    const parcial = unit * (Number(it.cantidad) || 0);
    total += parcial;
    const tr = document.createElement('tr');
    tr.innerHTML =
      `<td><select class="db-input" onchange="_bomSetMaterial(${idx}, this.value)">${_bomMaterialOptions(it.materialId)}</select></td>` +
      `<td><input class="db-input" placeholder="Descripción (si es línea manual)" value="${_escCP(it.descripcion)}" onchange="_bomSetField(${idx}, 'descripcion', this.value)" /></td>` +
      `<td><input class="db-input" type="number" step="any" min="0" value="${it.cantidad}" onchange="_bomSetField(${idx}, 'cantidad', this.value)" style="width:80px" /></td>` +
      `<td>${it.materialId != null
        ? _fmtCOPCP(unit)
        : `<input class="db-input" type="number" step="1" min="0" value="${it.precioManual}" onchange="_bomSetField(${idx}, 'precioManual', this.value)" style="width:110px" />`
      }</td>` +
      `<td class="bom-parcial">${_fmtCOPCP(parcial)}</td>` +
      `<td class="db-td-actions"><button class="btn-db btn-db-del" onclick="_bomRemoveRow(${idx})">🗑</button></td>`;
    tbody.appendChild(tr);
  });
  document.getElementById('bomTotal').textContent = _fmtCOPCP(total);
}

function _bomSetMaterial(idx, value) {
  const it = _bomDraftItems[idx];
  if (!it) return;
  it.materialId = value ? Number(value) : null;
  _renderBomEditor();
}

function _bomSetField(idx, field, value) {
  const it = _bomDraftItems[idx];
  if (!it) return;
  it[field] = (field === 'cantidad' || field === 'precioManual') ? Number(value) || 0 : value;
  _renderBomEditor();
}

function _bomRemoveRow(idx) {
  _bomDraftItems.splice(idx, 1);
  _renderBomEditor();
}

function bomAddRow() {
  _bomDraftItems.push({ id: Date.now() + Math.random(), materialId: null, descripcion: '', cantidad: 1, precioManual: 0 });
  _renderBomEditor();
}

function saveBomAndClose() {
  if (_bomCurrentPartId == null) return;
  NFS_COSTEO_DB.setBom(_bomCurrentPartId, _bomDraftItems);
  _renderCostPartsTable();
  if (typeof calculateCosteo === 'function') calculateCosteo();
  closePartBomModal();
}

function clearBomAndClose() {
  if (_bomCurrentPartId == null) return;
  if (!confirm('¿Quitar la lista de materiales de esta parte? El precio volverá a ser editable manualmente.')) return;
  NFS_COSTEO_DB.setBom(_bomCurrentPartId, []);
  _renderCostPartsTable();
  if (typeof calculateCosteo === 'function') calculateCosteo();
  closePartBomModal();
}

document.addEventListener('DOMContentLoaded', () => {
  NFS_COSTEO_DB.load();
});