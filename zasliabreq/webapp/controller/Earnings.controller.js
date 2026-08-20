sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/Dialog",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/TextArea",
    "sap/m/Button",
    "sap/m/library",
    "sap/m/MessageBox"
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, Dialog, Label, Text, TextArea, Button, MobileLibrary, MessageBox) {
        "use strict";
        var slectedRowIndex, excelContent, oViewModel, that, MainData, oBackEndModel, saveEvent, oFormatDate, sPernr, sReqId, FYBeg, FYEnd, rejectModel, oModle;
        return Controller.extend("zasliabreq.controller.Earnings", {
            onInit: function () {
                // IOS Device Submit and Cancel Button handling
                var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

                if (isIOS) {
                    var oToolbar = this.byId("idFooterToolbar");
                    if (oToolbar) {
                        oToolbar.removeAllContent();

                        var oHBox = new sap.m.HBox({
                            justifyContent: "Center",
                            width: "100%",
                            items: [
                                new sap.m.Button({
                                    text: "Back",
                                    type: "Accept",
                                    id: "idBack",
                                    icon: "sap-icon://close-command-field",
                                    visible: true,
                                    press: this.onPressBack.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "Reject Reason",
                                    type: "Reject",
                                    visible: "{oModle>/rejected}",
                                    press: this.onPressRejectReason.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                }),
                                new sap.m.Button({
                                    text: "{= ${oModle>/sEvent} === false ? 'Next' : 'Save and Next'}",
                                    type: "Accept",
                                    id: "idNext",
                                    icon: "sap-icon://open-command-field",
                                    visible: true,
                                    press: this.onPressNext.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                })
                            ]
                        });

                        oToolbar.addContent(oHBox);
                    }
                }
                this.getOwnerComponent().getRouter().getRoute('Earnings').attachPatternMatched(this._onObjectMatched, this);
                jQuery.sap.require("sap.m.MessageBox");
            },
            onPressRejectReason: function () {
                if (this.dialogFragment != undefined) {
                    this.dialogFragment.destroy();
                }

                //  if (!this.dialogFragment) {
                this.dialogFragment = sap.ui.xmlfragment("zasliabreq.fragments.RejectReason", this);
                sap.ui.getCore().byId("cancelBtn").attachPress(function () {
                    this.dialogFragment.close();
                    this.dialogFragment.destroy();
                }.bind(this));
                // }

                this.dialogFragment.attachAfterClose(function () {
                    this.destroy(); // view is destroyed as a video plays inside
                });
                this.dialogFragment.open();

            },
            onInstructionPopup: function () {

                MessageBox.information('1. Declare Spouse earning details.\n 2. Nature of Employment for salaried spouse to be  punched as �Central Govt/State Govt/PSU/Pvt Sector/Other�', {
                    title: "Important Instructions"
                });

            },

            onAttachItemOpen: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("oViewModel").getObject();
                window.open(obj.URI);
            },

            //Payload Attachment
            onAttachmentPress: function (oEvent) {
                saveEvent = true;
                oModle.setProperty("/sEvent", saveEvent);

                var oUploadCollection = oEvent.getSource();
                // Header Token
                var oCustomerHeaderToken = new sap.m.UploadCollectionParameter({
                    name: "x-csrf-token",
                    value: "securityTokenFromModel"
                });
                oUploadCollection.addHeaderParameter(oCustomerHeaderToken);

                //files with same name - not allowed
                var fileContent = oEvent.getParameter("files")[0] && oEvent.getParameter("files")[0];
                var uploadedFileNam = fileContent.name;
                var UI_items = oEvent.getSource().getItems();
                for (var a = 0; a < UI_items.length; a++) {
                    if (uploadedFileNam == UI_items[a].getFileName()) {
                        var msg = "Files cannot be uploaded with same name. Please rename the file and try uploading again";
                        MessageBox.success(msg, {
                            title: "Information"
                        });
                        oEvent.getSource().removeItem(a);
                        return;
                    }
                }

                sap.m.MessageToast.show("File Selected");
                // For Files to base64 string array-----
                //	var j = 0;
                //	var filedata = [];
                excelContent = [];
                that = this;
                if (window.File && window.FileReader && window.FileList && window.Blob) {
                    // var viewId = this.getView().getId();
                    // var b = document.getElementById(viewId + "--UploadCollection");
                    //	b.addEventListener('change', handleFileSelect, false);
                    this.handleFileSelect(oEvent);
                } else {
                    //alert('The File APIs are not fully supported in this browser.');
                }
            },

            handleFileSelect: function (evt) {
                var ftype1;
                var filedata = [];
                var j = 0;
                //	var files = evt.target.files;
                var files = evt.getParameters().files;
                for (var i = 0; i < files.length; i++) {
                    var file = files[i];
                    var reader = new FileReader();
                    var Linum = j;
                    /*	var fname = files.item(name).name;
                        var fileName = files.item(name).name;
                        var ftype = files.item(name).type;*/
                    var fname = file.name;
                    var ftype = file.type;

                    if (ftype === "image/jpeg") {
                        ftype1 = "image/jpg";

                    } else if (ftype === "application/kswps") {
                        ftype1 = ".PDF";
                    } else {
                        ftype1 = ftype;
                    }
                    reader.onload = function (readerEvt) {
                        var binaryString;
                        if (!readerEvt) {
                            binaryString = reader.content;
                        } else {
                            binaryString = readerEvt.target.result;
                        }
                        var base64 = btoa(binaryString);
                        var xfdata = {
                            RequestId: sReqId,
                            Pernr: sPernr,
                            Screen: "Spouse",
                            FileName: fname.toString(),
                            MimeType: ftype1.toString(),
                            Value: base64

                        };
                        filedata.push(xfdata);
                        excelContent.push(filedata);
                        oViewModel.oData.Attachment.results.push(xfdata);
                    };
                    if (FileReader.prototype.readAsBinaryString === undefined) {
                        FileReader.prototype.readAsBinaryString = function (
                            fileData) {
                            var binary = "";
                            var pt = this;
                            var reader = new FileReader();
                            reader.onload = function (readerEvt) {
                                var bytes = new Uint8Array(
                                    reader.result);
                                var length = bytes.byteLength;
                                for (var i = 0; i < length; i++) {
                                    binary += String.fromCharCode(bytes[i]);
                                }
                                pt.content = binary;
                                $(pt).trigger('onload');
                            };
                            reader.readAsArrayBuffer(fileData);
                            excelContent.push(filedata);
                            //		var fileName = filedata[0].Fname;

                        };
                    }
                    reader.readAsBinaryString(file);
                    j = j + 1;

                }
            },
            _onObjectMatched: function (oEvent) {

                this.OnPressCancel();
                this.onInstructionPopup();
                saveEvent = false;
                sap.ui.core.BusyIndicator.show();
                that = this;

                oBackEndModel = this.getOwnerComponent().getModel("oDataModel");
                sPernr = (oEvent.getParameter('arguments').sPernr).toString();
                sReqId = (oEvent.getParameter('arguments').sReqId).toString();
                FYBeg = (oEvent.getParameter('arguments').sBegda).toString();
                FYEnd = (oEvent.getParameter('arguments').sEndda).toString();

                oBackEndModel.read("/HeaderSet(Pernr='" + sPernr + "',ChildEntity='Spouse',LastYear=false,FYBegda=datetime'" + FYBeg + "',FYEndda=datetime'" + FYEnd + "')", {
                    urlParameters: {
                        "$expand": "Article,CreditCard,Deposit,FamilyLiability,Insurance,Attachment,Jewellery,LandBuilding,LoanLiability,OtherSources,Shares,Spouse,Vehicle,Summary"
                    },
                    success: (that._fGetGlobalDataSuccess),
                    error: (that._fBackEndInvocationError)
                });

                //to handle visibility if Status is approved 
                oModle = new sap.ui.model.json.JSONModel();
                oModle.setData([]);
                this.getView().setModel(oModle, "oModle");

                oModle.setProperty("/sEvent", saveEvent);

                this.getView().getModel("oModle").setProperty("/setVisible", true);
                this.getView().getModel("oModle").setProperty("/setUnvisible", false);
                this.getView().getModel("oModle").setProperty("/rejected", false);

                rejectModel = new sap.ui.model.json.JSONModel();
                rejectModel.setData([]);
                this.getView().setModel(rejectModel, "rejectModel");


                var dropdownModelType = new sap.ui.model.json.JSONModel();
                dropdownModelType.setData([]);
                this.getView().setModel(dropdownModelType, "dropdownModelType");



                var aFiltersType = [];
                aFiltersType.push(new sap.ui.model.Filter("Entity", sap.ui.model.FilterOperator.EQ, "Spouse"));
                aFiltersType.push(new sap.ui.model.Filter("FieldName", sap.ui.model.FilterOperator.EQ, "EmploymentType"));



                oBackEndModel.read("/DropDownListSet", {
                    filters: aFiltersType,
                    success: function (oData) {

                        sap.ui.core.BusyIndicator.hide();
                        that.getView().getModel("dropdownModelType").setData(oData.results);
                    },
                    error: (that._fBackEndInvocationError)
                });



            },

          _fGetGlobalDataSuccess: function (oData) {

    sap.ui.core.BusyIndicator.hide();

    that.getOwnerComponent("Earnings")
        .getModel("oGlobalModel")
        .setData(oData);

    that.getOwnerComponent("Earnings")
        .getModel("oGlobalModel")
        .setDefaultBindingMode("TwoWay");

    MainData = that.getOwnerComponent("Earnings").getModel("oGlobalModel");

    const status = oData.Status;

    if (status === "R") {

        rejectModel.setData({
            rejectReason: oData.Spouse.results[0].ApproverComments.split("-")[1],
            date: oData.Spouse.results[0].ApproverComments.split("-")[0]
        });

        sap.ui.getCore().setModel(rejectModel, "rejectModel");

        that.getView().getModel("oModle").setProperty("/rejected", true);
        that.getView().getModel("oModle").setProperty("/setVisible", true);
        that.getView().getModel("oModle").setProperty("/setUnvisible", false);

        that.byId("idModifyBtn")?.setVisible(true);
        that.byId("idDeleteItem")?.setVisible(true);
    }

    else if (
        status === "S" ||
        status === "A" ||
        status === "A1" ||
        status === "A2"
    ) {

        that.getView().getModel("oModle").setProperty("/rejected", false);
        that.getView().getModel("oModle").setProperty("/setVisible", false);
        that.getView().getModel("oModle").setProperty("/setUnvisible", true);

        that.byId("idAddBtn")?.setVisible(false);
        that.byId("idUpdateBtn")?.setVisible(false);
        that.byId("idCancelBtn")?.setVisible(false);
        that.byId("idModifyBtn")?.setVisible(false);
        that.byId("idDeleteItem")?.setVisible(false);

        const oTable = that.byId("idTable");
        if (oTable) {
            oTable.setMode("None");
            oTable.removeSelections(true);
        }
    }

    else if (status === "D") {

        that.getView().getModel("oModle").setProperty("/rejected", false);
        that.getView().getModel("oModle").setProperty("/setVisible", true);
        that.getView().getModel("oModle").setProperty("/setUnvisible", false);

        that.byId("idModifyBtn")?.setVisible(true);
        that.byId("idDeleteItem")?.setVisible(true);
    }

    oViewModel = new sap.ui.model.json.JSONModel(MainData.oData);
    that.getView().setModel(oViewModel, "oViewModel");
    oViewModel.setDefaultBindingMode("TwoWay");
},

            _fBackEndInvocationError: function (oData) {

                sap.ui.core.BusyIndicator.hide();
                var sMsg;
                if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                } else {
                    sMsg = oData.responseText;
                }
                sap.m.MessageBox.error(sMsg);
            },

            onSideNavigationSelect: function () {

                var selectedView = this.getView().byId("sideNavigation").getSelectedKey();
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo(selectedView, {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },

            onSelectSpouseEmp: function () {
                var seleteditem = this.byId('idspouseemp').getSelectedKey();
                if (seleteditem === "Yes" || seleteditem === "YES") {
                    this.byId('idLblTypeofErning').setVisible(true);
                    this.byId('idtypeoferning').setVisible(true);
                }
                else {
                    this.byId('idLblTypeofErning').setVisible(false);
                    this.byId('idtypeoferning').setVisible(false);
                    this.byId('idtypeoferning').setSelectedKey("");
                    this.byId('idLblNaturePro').setVisible(false);
                    this.byId('IdNature').setVisible(false);
                    this.byId('IdNature').setValue("");
                    this.byId('idLblNatureEmp').setVisible(false);
                    this.byId('idNatureofemp').setVisible(false);
                    this.byId('idNatureofemp').setValue("");
                    this.byId('idLblNatureBus').setVisible(false);
                    this.byId('IdNatureBus').setVisible(false);
                    this.byId('IdNatureBus').setValue("");
                    this.byId('idLblAnnEar').setVisible(false);
                    this.byId('IdAnnualEar').setVisible(false);
                    this.byId('IdAnnualEar').setValue("");
                    this.byId('IdLblNameEmp').setVisible(false);
                    this.byId('IdNameemp').setVisible(false);
                    this.byId('IdNameemp').setValue("");
                }
            },

            onTypeEmpSelect: function () {
                var seleteditem = this.byId('idtypeoferning').getSelectedKey();
                if (seleteditem === "Salaried") {
                    this.byId('idLblNaturePro').setVisible(false);
                    this.byId('IdNature').setVisible(false);
                    this.byId('IdNature').setValue("");
                    this.byId('idLblNatureEmp').setVisible(true);
                    this.byId('idNatureofemp').setVisible(true);
                    this.byId('idLblNatureBus').setVisible(false);
                    this.byId('IdNatureBus').setVisible(false);
                    this.byId('IdNatureBus').setValue("");
                    this.byId('idLblAnnEar').setVisible(true);
                    this.byId('IdAnnualEar').setVisible(true);
                    this.byId('IdLblNameEmp').setVisible(true);
                    this.byId('IdNameemp').setVisible(true);
                }
                else if (seleteditem === "Professional / Other Income") {
                    this.byId('idLblNaturePro').setVisible(true);
                    this.byId('IdNature').setVisible(true);
                    this.byId('idLblNatureEmp').setVisible(false);
                    this.byId('idNatureofemp').setVisible(false);
                    this.byId('idNatureofemp').setValue("");
                    this.byId('idLblNatureBus').setVisible(false);
                    this.byId('IdNatureBus').setVisible(false);
                    this.byId('IdNatureBus').setValue("");
                    this.byId('idLblAnnEar').setVisible(true);
                    this.byId('IdAnnualEar').setVisible(true);
                    this.byId('IdLblNameEmp').setVisible(false);
                    this.byId('IdNameemp').setVisible(false);
                    this.byId('IdNameemp').setValue("");
                }
                else {
                    this.byId('idLblNaturePro').setVisible(false);
                    this.byId('IdNature').setVisible(false);
                    this.byId('IdNature').setValue("");
                    this.byId('idLblNatureEmp').setVisible(false);
                    this.byId('idNatureofemp').setVisible(false);
                    this.byId('idNatureofemp').setValue("");
                    this.byId('idLblNatureBus').setVisible(true);
                    this.byId('IdNatureBus').setVisible(true);
                    this.byId('idLblAnnEar').setVisible(true);
                    this.byId('IdAnnualEar').setVisible(true);
                    this.byId('IdLblNameEmp').setVisible(false);
                    this.byId('IdNameemp').setVisible(false);
                    this.byId('IdNameemp').setValue("");
                }
            },

            onSameLastYearPressed: function () {

                sap.ui.core.BusyIndicator.show();

                oBackEndModel.read("/HeaderSet(Pernr='" + sPernr + "',ChildEntity='Spouse',LastYear=true,FYBegda=datetime'" + FYBeg + "',FYEndda=datetime'" + FYEnd + "')", {
                    urlParameters: {
                        "$expand": "Spouse"
                    },
                    success: (that._fGetLastyrDataSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },
            _fGetLastyrDataSuccess: function (oData) {
                saveEvent = true;
                oModle.setProperty("/sEvent", saveEvent);

                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("oViewModel").setData(oData);
                oViewModel.refresh();
                oViewModel.updateBindings()

                MainData = that.getView().getModel("oViewModel");
            },


            onPressAdd: function () {
                saveEvent = true;
                oModle.setProperty("/sEvent", saveEvent);

                if (this.getView().byId("idspouseemp").getSelectedKey() === "Yes" || this.getView().byId("idspouseemp").getSelectedKey() === "YES") {
                    if (this.byId('idtypeoferning').getSelectedKey() !== "") {
                        if (
                            this.byId('idNatureofemp').getVisible() === true &&
                            (this.byId('idNatureofemp').getValue() === "" ||
                                this.byId('IdAnnualEar').getValue() === "" ||
                                this.byId('IdNameemp').getValue() === "")
                        ) {
                            sap.m.MessageToast.show("Enter all mandatory fields");
                        }
                        else if (
                            this.byId('IdNatureBus').getVisible() === true &&
                            (this.byId('IdNatureBus').getValue() === "" ||
                                this.byId('IdAnnualEar').getValue() === "")

                        ) {
                            sap.m.MessageToast.show("Enter all mandatory fields");
                        }

                        else if (
                            this.byId('IdNature').getVisible() === true &&
                            (this.byId('IdNature').getValue() === "" ||
                                this.byId('IdAnnualEar').getValue() === "")

                        ) {
                            sap.m.MessageToast.show("Enter all mandatory fields");
                        }
                        else {
                            oViewModel.oData.Spouse.results.push({
                                SpouseEmployed: this.byId('idspouseemp').getSelectedKey().toLocaleUpperCase(),
                                EmploymentType: this.byId('idtypeoferning').getSelectedKey(),
                                ProfessionalNature: this.byId('IdNature').getValue(),
                                EmploymentNature: this.byId('idNatureofemp').getValue(),
                                BusinessName: this.byId('IdNatureBus').getValue(),
                                AnnualEarning: this.byId('IdAnnualEar').getValue(),
                                EmployerName: this.byId('IdNameemp').getValue(),
                                Pernr: sPernr,
                                Begda: null,
                                Endda: null,
                                Seqno: null,
                                Status: "",
                                StatusText: "",
                                ApproverComments: "",
                                Waers: "INR"


                            });
                            oViewModel.refresh();
                            oViewModel.updateBindings()
                            this.resetForm();
                        }
                    }
                    else {
                        sap.m.MessageToast.show("Please type of employment");
                    }
                }

                if (this.getView().byId("idspouseemp").getSelectedKey() === "No") {
                    oViewModel.oData.Spouse.results.push({
                        SpouseEmployed: this.byId('idspouseemp').getSelectedKey(),
                        EmploymentType: "",
                        ProfessionalNature: "",
                        EmploymentNature: "",
                        BusinessName: "",
                        AnnualEarning: "",
                        EmployerName: "",
                        Pernr: sPernr,
                        Begda: null,
                        Endda: null,
                        Seqno: null,
                        Status: "",
                        StatusText: "",
                        ApproverComments: "",
                        Waers: "INR"


                    });
                    oViewModel.refresh();
                    oViewModel.updateBindings()
                    this.resetForm();
                }


            },

            onPressUpdate: function (oEvent) {

                saveEvent = true;
                oModle.setProperty("/sEvent", saveEvent);

                if (
                    this.byId('idtypeoferning').getSelectedKey() !== ""
                ) {
                    if (
                        this.byId('idNatureofemp').getVisible() === true &&
                        (this.byId('idNatureofemp').getValue() === "" ||
                            this.byId('IdAnnualEar').getValue() === "" ||
                            this.byId('IdNameemp').getValue() === "")
                    ) {
                        sap.m.MessageToast.show("Enter all mandatory fields");
                    }
                    else if (
                        this.byId('IdNatureBus').getVisible() === true &&
                        (this.byId('IdNatureBus').getValue() === "" ||
                            this.byId('IdAnnualEar').getValue() === "")

                    ) {
                        sap.m.MessageToast.show("Enter all mandatory fields");
                    }

                    else if (
                        this.byId('IdNature').getVisible() === true &&
                        (this.byId('IdNature').getValue() === "" ||
                            this.byId('IdAnnualEar').getValue() === "")

                    ) {
                        sap.m.MessageToast.show("Enter all mandatory fields");
                    }
                    else {
                        oViewModel.oData.Spouse.results[slectedRowIndex].SpouseEmployed = this.byId('idspouseemp').getSelectedKey();
                        oViewModel.oData.Spouse.results[slectedRowIndex].EmploymentType = this.byId('idtypeoferning').getSelectedKey();
                        oViewModel.oData.Spouse.results[slectedRowIndex].ProfessionalNature = this.byId('IdNature').getValue();
                        oViewModel.oData.Spouse.results[slectedRowIndex].EmploymentNature = this.byId('idNatureofemp').getValue();
                        oViewModel.oData.Spouse.results[slectedRowIndex].BusinessName = this.byId('IdNatureBus').getValue();
                        oViewModel.oData.Spouse.results[slectedRowIndex].AnnualEarning = this.byId('IdAnnualEar').getValue();
                        oViewModel.oData.Spouse.results[slectedRowIndex].EmployerName = this.byId('IdNameemp').getValue();
                        oViewModel.refresh();
                        oViewModel.updateBindings()
                        this.resetForm();
                    }
                }
                else {
                    sap.m.MessageToast.show("Please fill all the mandatory fields");
                }
            },

            resetForm: function () {
                this.byId('idspouseemp').setSelectedKey("");
                this.byId('idtypeoferning').setSelectedKey("");
                this.byId('IdNature').setValue("");
                this.byId('idNatureofemp').setValue("");
                this.byId('IdNatureBus').setValue("");
                this.byId('IdAnnualEar').setValue("");
                this.byId('IdNameemp').setValue("");
                this.byId('idLblNaturePro').setVisible(false);
                this.byId('IdNature').setVisible(false);
                this.byId('idLblNatureEmp').setVisible(false);
                this.byId('idNatureofemp').setVisible(false);
                this.byId('idLblNatureBus').setVisible(false);
                this.byId('IdNatureBus').setVisible(false);
                this.byId('idLblAnnEar').setVisible(false);
                this.byId('IdAnnualEar').setVisible(false);
                this.byId('IdLblNameEmp').setVisible(false);
                this.byId('IdNameemp').setVisible(false);
                this.byId('idLblTypeofErning').setVisible(false);
                this.byId('idtypeoferning').setVisible(false);
            },

          onDeleteItem: function () {

    if (slectedRowIndex === undefined) {
        sap.m.MessageToast.show("Please select a row to delete");
        return;
    }

    saveEvent = true;
    oModle.setProperty("/sEvent", true);

    oViewModel.oData.Spouse.results.splice(slectedRowIndex, 1);
    oViewModel.refresh(true);

    slectedRowIndex = undefined;

    this.byId("idModifyBtn").setEnabled(false);
    this.byId("idDeleteItem").setEnabled(false);

    sap.m.MessageToast.show("Record deleted. Please save to confirm.");
},

           handleModifySelectedItem: function () {

    if (slectedRowIndex === undefined) {
        sap.m.MessageToast.show("Please select a row to Modify");
        return;
    }

    saveEvent = true;
    oModle.setProperty("/sEvent", true);
    oModle.setProperty("/editMode", true);

    const oData = oViewModel.oData.Spouse.results[slectedRowIndex];
    this.byId("idspouseemp").setSelectedKey(oData.SpouseEmployed);

    if (oData.SpouseEmployed === "YES" || oData.SpouseEmployed === "Yes") {

        this.byId("idLblTypeofErning").setVisible(true);
        this.byId("idtypeoferning").setVisible(true);
        this.byId("idtypeoferning").setSelectedKey(oData.EmploymentType);
        this.onTypeEmpSelect();

        this.byId("IdNature").setValue(oData.ProfessionalNature);
        this.byId("idNatureofemp").setValue(oData.EmploymentNature);
        this.byId("IdNatureBus").setValue(oData.BusinessName);
        this.byId("IdAnnualEar").setValue(oData.AnnualEarning);
        this.byId("IdNameemp").setValue(oData.EmployerName);

    } else {
        this.resetForm();
        this.byId("idspouseemp").setSelectedKey(oData.SpouseEmployed);
    }
    this.byId("idAddBtn").setVisible(false);
    this.byId("idUpdateBtn").setVisible(true);
    this.byId("idCancelBtn").setVisible(true);
},

            OnPressCancel: function () {
                const oView = this.getView();
                const oAddBtn = oView.byId("idAddBtn");
                const oUpdateBtn = oView.byId("idUpdateBtn");
                const oCancelBtn = oView.byId("idCancelBtn");
                const oModifyBtn = this.byId("idModifyBtn");
                const oDeleteItem = this.byId("idDeleteItem");

                const oTable = oView.byId("idTable");
                if (oAddBtn) oAddBtn.setVisible(true);
                if (oUpdateBtn) oUpdateBtn.setVisible(false);
                if (oCancelBtn) oCancelBtn.setVisible(false);
                if (oModifyBtn) oModifyBtn.setEnabled(false);
                if (oDeleteItem) oDeleteItem.setEnabled(false);
                if (oTable) oTable.removeSelections(true);
                this.resetForm();
            },

          onTableRowSelect: function (oEvent) {

    const aPaths = oEvent.getSource().getSelectedContextPaths();
    if (!aPaths || aPaths.length === 0) {
        slectedRowIndex = undefined;
        return;
    }

    slectedRowIndex = parseInt(
        aPaths[0].split("/").pop(),
        10
    );

    this.byId("idModifyBtn").setEnabled(true);
    this.byId("idDeleteItem").setEnabled(true);
},

            onDeleteFileItem: function (oEvent) {


                if (oViewModel.oData.Attachment.results.length > 0) {
                    for (var i = 0; i < oViewModel.oData.Attachment.results.length; i++) {
                        var attachFound = false;

                        if (oViewModel.oData.Attachment.results[i].FileName == oEvent.getSource().getFileName()) {
                            oViewModel.oData.Attachment.results.splice(i, 1);
                            saveEvent = true;
                            oModle.setProperty("/sEvent", saveEvent);

                        }

                    }
                }

                oViewModel.refresh();
                oViewModel.updateBindings()


            },

            onPressNext: function () {

                if (saveEvent === true) {

                    for (var i = 0; i < MainData.oData.Spouse.results.length; i++) {

                        if (MainData.oData.Spouse.results[i].SpouseEmployed === "No") {
                            MainData.oData.Spouse.results[i].AnnualEarning = null;
                        }

                        // Passing SpouseEmployed Caps log
                        var SpouseEmployed = MainData.oData.Spouse.results[i].SpouseEmployed.toLocaleUpperCase();
                        MainData.oData.Spouse.results[i].SpouseEmployed = SpouseEmployed;
                    }

                    sap.ui.core.BusyIndicator.show();
                    //Payload for Saving a Draft 

                    MainData.oData.Status = "D";
                    MainData.oData.ChildEntity = "Spouse";
                    MainData.oData.Reqid = sReqId;

                    oBackEndModel.create("/HeaderSet", MainData.oData, {
                        success: (that._fGetSaveCallSuccess),
                        error: (that._fBackEndInvocationError)
                    });
                }
                else {
                    var oRouter = sap.ui.core.UIComponent.getRouterFor(that);
                    oRouter.navTo("Sources", {
                        sPernr: sPernr,
                        sReqId: sReqId,
                        sBegda: FYBeg,
                        sEndda: FYEnd
                    });
                }
            },

            _fGetSaveCallSuccess: function (oData) {

                sap.ui.core.BusyIndicator.hide();
                sap.m.MessageBox.success("Data Saved Successfully as Draft");
                var oRouter = sap.ui.core.UIComponent.getRouterFor(that);
                oRouter.navTo("Sources", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },

            onPressBack: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Family", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },

            onPressMain: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Mainview", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },

            onPressLand: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Land", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },

            onPressVeh: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Vehical", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },

            onPressIns: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Insurence", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },

            onPressJew: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Jewellery", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },

            onPressShares: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Shares", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },

            onPressDep: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Deposit", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },

            onPressArt: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Articles", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },

            onPressCredit: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Credit", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },

            onPressLoans: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Loans", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },

            onPressFamily: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Family", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },

            onPressSources: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Sources", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },

            onPressSumm: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Summary", {
                    sPernr: sPernr,
                    sReqId: sReqId,
                    sBegda: FYBeg,
                    sEndda: FYEnd
                });
            },

            onBeforeRendering: function () {
                this.byId('idTable').setModel(oViewModel);
            }
        });
    });
