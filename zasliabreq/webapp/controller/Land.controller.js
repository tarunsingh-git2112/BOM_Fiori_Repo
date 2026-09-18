sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/Dialog",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/TextArea",
    "sap/m/Button",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/library",
    "sap/m/MessageBox",
    "sap/ui/model/json/JSONModel"

],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (Controller, Dialog, Label, Text, TextArea, Button, Filter, FilterOperator, MobileLibrary, MessageBox, JSONModel) {
        "use strict";
        var slectedRowIndex, landViewModel, that, MainData, oBackEndModel, newRowData, saveEvent, sPernr, sReqId, FYBeg, FYEnd, oFormatDate, excelContent, Sale, MandtErr, rejectModel, oModle;
        return Controller.extend("zasliabreq.controller.Land", {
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
                this.getOwnerComponent().getRouter().getRoute('Land').attachPatternMatched(this._onObjectMatched, this);
                jQuery.sap.require("sap.m.MessageBox");
            },

           _fGetGlobalDataSuccess: function (oData) {

    sap.ui.core.BusyIndicator.hide();

    oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
        pattern: "dd/MM/yyyy"
    });

    if (oData.LandBuilding && oData.LandBuilding.results) {
        oData.LandBuilding.results.forEach(function (item) {
            if (item.PurchaseDate) {
                item.PurchaseDate = oFormatDate.format(
                    new Date(item.PurchaseDate)
                );
            }
        });
    }

    that.getOwnerComponent("Land")
        .getModel("oGlobalModel")
        .setData(oData);

    that.getOwnerComponent("Land")
        .getModel("oGlobalModel")
        .setDefaultBindingMode("TwoWay");

    MainData = that.getOwnerComponent("Land").getModel("oGlobalModel");

    const status = oData.Status;

    if (
        status === "S" ||
        status === "A" ||
        status === "A1" ||
        status === "A2"
    ) {

        that.getView().getModel("oModle").setProperty("/setVisible", false);
        that.getView().getModel("oModle").setProperty("/setUnvisible", true);
        that.getView().getModel("oModle").setProperty("/rejected", false);

        that.byId("idAddBtn")?.setVisible(false);
        that.byId("idUpdateBtn")?.setVisible(false);
        that.byId("idCancelBtn")?.setVisible(false);

        that.byId("idModifyBtn")?.setVisible(false);
        that.byId("idDeleteItem")?.setVisible(false);

        const oTable = that.byId("idLandTable");
        if (oTable) {
            oTable.setMode("None");
            oTable.removeSelections(true);
        }
    }

    else if (status === "R") {

        rejectModel.setData({
            rejectReason: oData.LandBuilding.results[0].ApproverComments.split("-")[1],
            date: oData.LandBuilding.results[0].ApproverComments.split("-")[0]
        });
        sap.ui.getCore().setModel(rejectModel, "rejectModel");

        that.getView().getModel("oModle").setProperty("/rejected", true);
        that.getView().getModel("oModle").setProperty("/setVisible", true);
        that.getView().getModel("oModle").setProperty("/setUnvisible", false);
        that.byId("idModifyBtn").setVisible(true);
        that.byId("idDeleteItem").setVisible(true);
        that.byId("idModifyBtn").setEnabled(false);
        that.byId("idDeleteItem").setEnabled(false);
    }


    else { // status === "D"

        that.getView().getModel("oModle").setProperty("/rejected", false);
        that.getView().getModel("oModle").setProperty("/setVisible", true);
        that.getView().getModel("oModle").setProperty("/setUnvisible", false);
        that.byId("idModifyBtn").setVisible(true);
        that.byId("idDeleteItem").setVisible(true);
        that.byId("idModifyBtn").setEnabled(false);
        that.byId("idDeleteItem").setEnabled(false);
    }

    landViewModel = new sap.ui.model.json.JSONModel(MainData.oData);
    that.getView().setModel(landViewModel, "landViewModel");
    landViewModel.setDefaultBindingMode("TwoWay");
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

            onSelectPropOwn: function () {
                var seleteditem = this.byId('idRegisteredd').getSelectedKey();
                if (seleteditem === "Others" || seleteditem === "Other") {
                    this.byId('idotherPropOwner').setVisible(true);

                }
                else {
                    this.byId('idotherPropOwner').setVisible(false);
                }

            },

            onEnterTobeSoldValue: function (oEvent) {
                var totalArea = Number(this.getView().byId("idTotalArea").getValue());
                var soldArea = Number(this.getView().byId("idSoldArea").getValue());
                if (totalArea < soldArea) {
                    sap.m.MessageBox.error("Area to be sold cannot be grater than Total Area");
                    oEvent.getSource().setValue("");
                    return true;
                }
                else {
                    return false;
                }
            },

            onPropertyTypeSelect: function () {
                //-----------------Chnages here 

                this.byId('idLblSoldArea').setVisible(true);
                this.byId('idSoldArea').setVisible(true);
                var SelectedType;
                if (this.getView().byId("idPropertyType").getSelectedKey() === "Land") {
                    SelectedType = "Land"
                }

                else {
                    SelectedType = "Building"

                }
                if (this.oItem === "Purchase") {
                    this.byId('idLblSoldArea').setVisible(false);
                    this.byId('idSoldArea').setVisible(false);

                } else {
                    this.byId('idLblSoldArea').setVisible(true);
                    this.byId('idSoldArea').setVisible(true);

                }

                var aFilters1 = [];
                aFilters1.push(new sap.ui.model.Filter("Entity", sap.ui.model.FilterOperator.EQ, "LandBuilding"));
                aFilters1.push(new sap.ui.model.Filter("FieldName", sap.ui.model.FilterOperator.EQ, "LandClasification"));
                aFilters1.push(new sap.ui.model.Filter("DepFieldValue", sap.ui.model.FilterOperator.EQ, SelectedType));

                oBackEndModel.read("/DropDownListSet", {
                    filters: aFilters1,
                    success: function (oData) {

                        sap.ui.core.BusyIndicator.hide();
                        that.getView().getModel("dropdownModelClassi").setData(oData.results);
                    },
                    error: (that._fBackEndInvocationError)
                });

            },

            _onObjectMatched: function (oEvent) {
                MandtErr = false;
                this.OnPressCancel();
                this.onInstructionPopup();
                sPernr = (oEvent.getParameter('arguments').sPernr).toString();
                sReqId = (oEvent.getParameter('arguments').sReqId).toString();
                FYBeg = (oEvent.getParameter('arguments').sBegda).toString();
                FYEnd = (oEvent.getParameter('arguments').sEndda).toString();


                this.getView().byId("iddateofAcq").setMinDate(new Date(1800, 1, 1));
                this.getView().byId("iddateofAcq").setMaxDate(new Date());

                //to handle visibility if Status is approved 
                oModle = new sap.ui.model.json.JSONModel();
                oModle.setData([]);
                this.getView().setModel(oModle, "oModle");


                this.getView().getModel("oModle").setProperty("/setVisible", true);
                this.getView().getModel("oModle").setProperty("/setUnvisible", false);
                this.getView().getModel("oModle").setProperty("/rejected", false);

                rejectModel = new sap.ui.model.json.JSONModel();
                rejectModel.setData([]);
                this.getView().setModel(rejectModel, "rejectModel");

                saveEvent = false;
                oModle.setProperty("/sEvent", saveEvent);

                sap.ui.core.BusyIndicator.show();
                that = this;

                oBackEndModel = this.getOwnerComponent().getModel("oDataModel");

                oBackEndModel.read("/HeaderSet(Pernr='" + sPernr + "',ChildEntity='LandBuilding',LastYear=false,FYBegda=datetime'" + FYBeg + "',FYEndda=datetime'" + FYEnd + "')", {
                    urlParameters: {
                        "$expand": "Article,CreditCard,Deposit,FamilyLiability,Insurance,Attachment,Jewellery,LandBuilding,LoanLiability,OtherSources,Shares,Spouse,Vehicle,Summary"
                    },
                    success: (that._fGetGlobalDataSuccess),
                    error: (that._fBackEndInvocationError)
                });


                newRowData = [];


                var dropdownModelProtype = new sap.ui.model.json.JSONModel();
                dropdownModelProtype.setData([]);
                this.getView().setModel(dropdownModelProtype, "dropdownModelProtype");

                var dropdownModelClassi = new sap.ui.model.json.JSONModel();
                dropdownModelClassi.setData([]);
                this.getView().setModel(dropdownModelClassi, "dropdownModelClassi");

                var dropdownModelStatus = new sap.ui.model.json.JSONModel();
                dropdownModelStatus.setData([]);
                this.getView().setModel(dropdownModelStatus, "dropdownModelStatus");

                var dropdownModelSource = new sap.ui.model.json.JSONModel();
                dropdownModelSource.setData([]);
                this.getView().setModel(dropdownModelSource, "dropdownModelSource");

                var dropdownModelUnit = new sap.ui.model.json.JSONModel();
                dropdownModelUnit.setData([]);
                this.getView().setModel(dropdownModelUnit, "dropdownModelUnit");

                ///DropDownListSet?$filter=Entity eq 'LAND' and FieldName eq 'PROPERTY_TYPE'

                var aFilters = [];
                aFilters.push(new sap.ui.model.Filter("Entity", sap.ui.model.FilterOperator.EQ, "LandBuilding"));
                aFilters.push(new sap.ui.model.Filter("FieldName", sap.ui.model.FilterOperator.EQ, "PropertyType"));



                var aFilters2 = [];
                aFilters2.push(new sap.ui.model.Filter("Entity", sap.ui.model.FilterOperator.EQ, "LandBuilding"));
                aFilters2.push(new sap.ui.model.Filter("FieldName", sap.ui.model.FilterOperator.EQ, "PropertyStatus"));

                var aFilters3 = [];
                aFilters3.push(new sap.ui.model.Filter("Entity", sap.ui.model.FilterOperator.EQ, "LandBuilding"));
                aFilters3.push(new sap.ui.model.Filter("FieldName", sap.ui.model.FilterOperator.EQ, "SourceFunding"));

                var aFilters4 = [];
                aFilters4.push(new sap.ui.model.Filter("Entity", sap.ui.model.FilterOperator.EQ, "LandBuilding"));
                aFilters4.push(new sap.ui.model.Filter("FieldName", sap.ui.model.FilterOperator.EQ, "LandUnits"));

                oBackEndModel.read("/DropDownListSet", {
                    filters: aFilters,
                    success: function (oData) {

                        sap.ui.core.BusyIndicator.hide();
                        that.getView().getModel("dropdownModelProtype").setData(oData.results);
                    },
                    error: (that._fBackEndInvocationError)
                });


                oBackEndModel.read("/DropDownListSet", {
                    filters: aFilters2,
                    success: function (oData) {

                        sap.ui.core.BusyIndicator.hide();
                        that.getView().getModel("dropdownModelStatus").setData(oData.results);
                    },
                    error: (that._fBackEndInvocationError)
                });

                oBackEndModel.read("/DropDownListSet", {
                    filters: aFilters3,
                    success: function (oData) {

                        sap.ui.core.BusyIndicator.hide();
                        that.getView().getModel("dropdownModelSource").setData(oData.results);
                    },
                    error: (that._fBackEndInvocationError)
                });
                oBackEndModel.read("/DropDownListSet", {
                    filters: aFilters4,
                    success: function (oData) {

                        sap.ui.core.BusyIndicator.hide();
                        that.getView().getModel("dropdownModelUnit").setData(oData.results);
                    },
                    error: (that._fBackEndInvocationError)
                });
            },

            onAttachItemOpen: function (oEvent) {
                var obj = oEvent.getSource().getBindingContext("landViewModel").getObject();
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

                if (window.File && window.FileReader && window.FileList && window.Blob) {
                    // var viewId = this.getView().getId();
                    // var b = document.getElementById(viewId + "--UploadCollection");
                    //	b.addEventListener('change', handleFileSelect, false);
                    this.handleFileSelect(oEvent);
                } else {
                    //alert('The File APIs are not fully supported in this browser.');
                }

                sap.m.MessageToast.show("File Selected");
                // For Files to base64 string array-----
                //	var j = 0;
                //	var filedata = [];
                excelContent = [];
                that = this;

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
                    // var fname = files.item(name).name;
                    // var fileName = files.item(name).name;
                    // var ftype = files.item(name).type;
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
                            Screen: "LandBuilding",
                            FileName: file.name.toString(),
                            MimeType: file.type.toString(),
                            Value: ""

                        };
                        filedata.push(xfdata);
                        excelContent.push(filedata);

                        landViewModel.oData.Attachment.results.push(xfdata);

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



            onInstructionPopup: function () {

                MessageBox.information('1. All properties including joint properties, inherited/ acquired during the year should be submitted. \n 2. Market Value at the time of Purchase/ Inheritance shall be quoted along with all other details. \n 3. In case, there is no purchase/ inheritance, please click "same as last year" and go to next step. \n 4. Do not Modify price value of already acquired or inherited land. \n  5. Incase of �SALE� of already acquired property, then modify existing entry by changing the field name �Entry TYPE� as SALE, enter Selling price and Update. \n 6. �SALE� of any acquired asset is possible only when there is a Purchase entry of that acquired property. \n 7. In case of under construction property, the value of asset should be reported as Loan Amount Disbursed + Margin Amount Paid', {
                    title: "Important Instructions"
                });

            },



            calculateProfitLoss: function () {
                if (Sale) {
                    if (this.getView().byId("idmPrice1").getValue() !== "" && this.getView().byId("idSellingPrice").getValue() !== "") {
                        var sp = Number(this.getView().byId("idSellingPrice").getValue());
                        var PurchaseVal = Number(this.getView().byId("idmPrice1").getValue());
                        var ProfitLoss = Number(sp - PurchaseVal);
                        this.getView().byId("idProfitLoss").setValue(ProfitLoss);
                    }

                }
                else {
                    if (this.getView().byId("idmPrice").getValue() !== "" && this.getView().byId("idSellingPrice").getValue() !== "") {
                        var sp = Number(this.getView().byId("idSellingPrice").getValue());
                        var PurchaseVal = Number(this.getView().byId("idmPrice").getValue());
                        var ProfitLoss = Number(sp - PurchaseVal);
                        this.getView().byId("idProfitLoss").setValue(ProfitLoss);
                    }

                }


            },
            onSameLastYearPressed: function () {

                var oBackEndModel = this.getOwnerComponent().getModel("oDataModel");
                sap.ui.core.BusyIndicator.show();

                oBackEndModel.read("/HeaderSet(Pernr='" + sPernr + "',ChildEntity='LandBuilding',LastYear=true,FYBegda=datetime'" + FYBeg + "',FYEndda=datetime'" + FYEnd + "')", {
                    urlParameters: {
                        "$expand": "LandBuilding"
                    },
                    success: (that._fGetLastyrDataSuccess),
                    error: (that._fBackEndInvocationError)
                });


            },
            _fGetLastyrDataSuccess: function (oData) {
                saveEvent = true;
                oModle.setProperty("/sEvent", saveEvent);

                sap.ui.core.BusyIndicator.hide();
                for (var i = 0; i < oData.LandBuilding.results.length; i++) {

                    oData.LandBuilding.results[i].PurchaseDate = oFormatDate.format(oData.LandBuilding.results[i].PurchaseDate);
                }
                that.getView().getModel("landViewModel").setData(oData);
                landViewModel.refresh();
                landViewModel.updateBindings()
                MainData = that.getView().getModel("landViewModel");

            },

            onSourceFundSelect: function (oEvent) {

                var seleteditem = this.byId('idSource').getSelectedKey();
                if (seleteditem === "Others" || seleteditem === "Other") {
                    this.byId('idotherFundsources').setVisible(true);

                }
                else {
                    this.byId('idotherFundsources').setVisible(false);
                }

            },

            onSourceAcquiChange: function () {
                var seleteditem = this.byId('idAquired').getSelectedKey();
                if (seleteditem === "Others" || seleteditem === "Other") {
                    this.byId('idotherAquiSources').setVisible(true);
                }
                else {
                    this.byId('idotherAquiSources').setVisible(false);
                }
            },



            resetForm: function () {
                this.byId('idPropertyType').setSelectedKey("");
                this.byId('idLocation').setValue("");
                this.byId('idPincode').setValue("");
                this.byId('idMunicipleNo').setValue("");
                this.byId('idMunicipleNoIn').setSelectedKey("");
                this.byId('idRegisteredd').setSelectedKey("");
                this.byId('idOwenership').setValue("");
                this.byId('idSource').setSelectedKey("");
                this.byId('idotherFundsources').setValue("");
                this.byId('idotherFundsources').setVisible(false);
                this.byId('idotherPropOwner').setValue("");
                this.byId('idotherPropOwner').setVisible(false);
                this.byId('idTotalArea').setValue("");
                this.byId('idmeasurmentUnit').setSelectedKey("");
                this.byId('idPropertyCon1').setValue("");
                this.byId('idPropertyCon2').setValue("");
                this.byId('OtherContributionName').setValue("");
                this.byId('idClasification').setSelectedKey("");
                this.byId('iddateofAcq').setValue("");
                this.byId('idAquired').setSelectedKey("");
                this.byId('idotherAquiSources').setValue("");
                this.byId('idotherAquiSources').setVisible(false);
                this.byId('idmPrice').setValue("");
                this.byId('idmPrice1').setValue("");
                this.byId('idSellingPrice').setValue("");
                this.byId('idProperties').setSelectedKey("");
                this.byId('idProfitLoss').setValue("");
                this.byId('idProfitLoss').setVisible(false);

                this.byId('idotherFundsources').setVisible(false);

                this.byId('idLblSoldArea').setVisible(false);
                this.byId('idSoldArea').setVisible(false);
                this.byId('idSoldArea').setValue("");



            },

            onPressAdd: function (oEvent) {
                if (this.onEnterTobeSoldValue()) {
                    return;
                }
                saveEvent = true;
                oModle.setProperty("/sEvent", saveEvent);



                if (
                    this.byId('idPropertyType').getSelectedKey() != "" &&
                    this.byId('idLocation').getValue() != "" &&
                    this.byId('idPincode').getValue() != "" &&

                    this.byId('idRegisteredd').getSelectedKey() != "" &&
                    this.byId('idOwenership').getValue() != "" &&


                    this.byId('idTotalArea').getValue() != "" &&
                    this.byId('idmeasurmentUnit').getSelectedKey() != "" &&
                    this.byId('idPropertyCon1').getValue() != "" &&
                    this.byId('idPropertyCon2').getValue() != "" &&
                    this.byId('OtherContributionName').getValue() != "" &&
                    this.byId('idClasification').getSelectedKey() != "" &&
                    this.byId('iddateofAcq').getValue() != "" &&
                    // this.byId('idAquired').getSelectedKey() != "" && //(07.07.2023) Commented as they need it based on selection.

                    //  this.byId('idmPrice').getValue() != "" &&
                    this.byId('idProperties').getSelectedKey() != ""

                ) {

                    if (Number(this.byId('idOwenership').getValue()) > 100) {
                        sap.m.MessageToast.show("Extent of Ownership cannot be more than 100%");
                        MandtErr = true;
                    }
                    else if (this.byId('idotherFundsources').getVisible() === true && this.byId('idotherFundsources').getValue() === "") {
                        sap.m.MessageToast.show("Enter Other sources of funds");
                        MandtErr = true;
                    }
                    else if (this.byId('idotherPropOwner').getVisible() === true && this.byId('idotherPropOwner').getValue() === "") {
                        sap.m.MessageToast.show("Enter Other sources of funds");
                        MandtErr = true;
                    }
                    else if (this.byId('idSellingPrice').getVisible() === true && (this.byId('idSellingPrice').getValue() === "" || this.byId('idProfitLoss').getValue() === "")) {

                        sap.m.MessageToast.show("Enter Selling Price or Profit Loss");
                        MandtErr = true;
                    }
                    else if (this.byId('idmPrice').getVisible() === true && this.byId('idmPrice').getValue() === "") {
                        sap.m.MessageToast.show("Please enter Price/Market value at the time of Purchase");
                        MandtErr = true;
                    }
                    else if (this.byId('idmPrice1').getVisible() === true && this.byId('idmPrice1').getValue() === "") {
                        sap.m.MessageToast.show("Please enter Price/Market value of sold area of land at the time of Purchase");
                        MandtErr = true;
                    }
                    else if (this.byId('idotherAquiSources').getVisible() === true && this.byId('idotherAquiSources').getValue() === "") {
                        sap.m.MessageToast.show("Enter Other sources of Acquisition");
                        MandtErr = true;
                    }
                    else if (this.byId('idPincode').getValue().startsWith("0") === true) {
                        sap.m.MessageToast.show("Pincode cannot starts with 0");
                        MandtErr = true;
                    }
                    else if (this.byId('idSoldArea').getVisible() === true && this.byId('idSoldArea').getValue() === "") {
                        sap.m.MessageToast.show("Please Enter Area to be sold");
                        MandtErr = true;
                    }
                    else if (this.byId('idMunicipleNoIn').getVisible() === true && this.byId('idMunicipleNoIn').getValue() === "") {
                        sap.m.MessageToast.show("Please Enter Municiple Number");
                        MandtErr = true;
                    }
                    else if (this.byId('idMunicipleNo').getVisible() === true && this.byId('idMunicipleNo').getSelectedKey() === "") {
                        sap.m.MessageToast.show("Please Enter Municiple Number");
                        MandtErr = true;
                    }
                    else {

                        if (Sale) {
                            var ReceipteNo = this.byId('idMunicipleNo').getSelectedKey();
                            var MarketValue = this.byId('idmPrice1').getValue();
                        }
                        else {
                            var ReceipteNo = this.byId('idMunicipleNoIn').getValue();
                            var MarketValue = this.byId('idmPrice').getValue();
                        }

                        landViewModel.oData.LandBuilding.results.push({
                            PropertyStatus: this.byId('idProperties').getSelectedKey(),
                            PropertyType: this.byId('idPropertyType').getSelectedKey(),
                            Location: this.byId('idLocation').getValue(),
                            Pincode: this.byId('idPincode').getValue(),
                            ReceipteNo: ReceipteNo,
                            OwnerName: this.byId('idRegisteredd').getSelectedKey(),
                            Otherowner: this.byId('idotherPropOwner').getValue(),
                            PropertyPergentage: this.byId('idOwenership').getValue(),
                            SourceFunding: this.byId('idSource').getSelectedKey(),
                            OtherSource: this.byId('idotherFundsources').getValue(),
                            AreaOfLand: this.byId('idTotalArea').getValue(),
                            Landsaleunit: this.byId('idSoldArea').getValue(),
                            LandUnits: this.byId('idmeasurmentUnit').getSelectedKey(),
                            SalaryContribution: this.byId('idPropertyCon1').getValue(),
                            OtherContribution: this.byId('idPropertyCon2').getValue(),
                            OtherContributionName: this.byId('OtherContributionName').getValue(),
                            LandClasification: this.byId('idClasification').getSelectedKey(),
                            PurchaseDate: oFormatDate.format(this.byId('iddateofAcq').getDateValue()),
                            Aquired: this.byId('idAquired').getSelectedKey(),
                            OthersAcquired: this.byId('idotherAquiSources').getValue(),
                            MarketValue: MarketValue,

                            SellingPrice: this.byId('idSellingPrice').getValue(),
                            SaleProfitLoss: this.byId('idProfitLoss').getValue(),
                            Begda: null,
                            Endda: null,
                            Pernr: sPernr,
                            Seqno: null,
                            Status: "",
                            StatusText: "",
                            ApproverComments: "",
                            Waers: "INR"


                        });
                        //  landViewModel.setData(newRowData);
                        landViewModel.updateBindings();
                        landViewModel.refresh();//which will add the new record

                        this.resetForm();
                        var add = true;
                        this.onSave(add);
                        MandtErr = false;
                    }
                }
                else {
                    sap.m.MessageToast.show("Please fill all  the mandatory fields");
                    MandtErr = true;
                }

            },

            onPressUpdate: function (oEvent) {
                if (this.onEnterTobeSoldValue()) {
                    return;
                }
                saveEvent = true;
                oModle.setProperty("/sEvent", saveEvent);

                if (
                    this.byId('idPropertyType').getSelectedKey() != "" &&
                    this.byId('idLocation').getValue() != "" &&
                    this.byId('idPincode').getValue() != "" &&

                    this.byId('idRegisteredd').getSelectedKey() != "" &&
                    this.byId('idOwenership').getValue() != "" &&
                    // this.byId('idSource').getSelectedKey() != "" &&
                    this.byId('idTotalArea').getValue() != "" &&
                    this.byId('idmeasurmentUnit').getSelectedKey() != "" &&
                    this.byId('idPropertyCon1').getValue() != "" &&
                    this.byId('idPropertyCon2').getValue() != "" &&
                    this.byId('OtherContributionName').getValue() != "" &&
                    this.byId('idClasification').getSelectedKey() != "" &&
                    this.byId('iddateofAcq').getValue() != "" &&
                    // this.byId('idAquired').getSelectedKey() != "" && //(07.07.2023) Commented as they need it based on selection.
                    //  this.byId('idmPrice').getValue() != "" &&
                    this.byId('idProperties').getSelectedKey() != ""

                ) {

                    if (Number(this.byId('idOwenership').getValue()) > 100) {
                        sap.m.MessageToast.show("Extent of Ownership cannot be more than 100%");
                        MandtErr = true;
                    }
                    else if (this.byId('idotherFundsources').getVisible() === true && this.byId('idotherFundsources').getValue() === "") {
                        sap.m.MessageToast.show("Enter Other sources of funds");
                        MandtErr = true;
                    }
                    else if (this.byId('idmPrice').getVisible() === true && this.byId('idmPrice').getValue() === "") {
                        sap.m.MessageToast.show("Please enter Price/Market value at the time of Purchase");
                        MandtErr = true;
                    }
                    else if (this.byId('idmPrice1').getVisible() === true && this.byId('idmPrice1').getValue() === "") {
                        sap.m.MessageToast.show("Please enter Price/Market value of sold area of land at the time of Purchase");
                        MandtErr = true;
                    }
                    else if (this.byId('idotherPropOwner').getVisible() === true && this.byId('idotherPropOwner').getValue() === "") {
                        sap.m.MessageToast.show("Enter Other sources of funds");
                        MandtErr = true;
                    }
                    else if (this.byId('idotherAquiSources').getVisible() === true && this.byId('idotherAquiSources').getValue() === "") {
                        sap.m.MessageToast.show("Enter Other sources of Acquisition");
                        MandtErr = true;
                    }
                    else if (this.byId('idSellingPrice').getVisible() === true && (this.byId('idSellingPrice').getValue() === "" || this.byId('idProfitLoss').getValue() === "")) {
                        MandtErr = true;
                        sap.m.MessageToast.show("Enter Selling Price or Profit Loss");
                    }
                    else if (this.byId('idPincode').getValue().startsWith("0") === true) {
                        sap.m.MessageToast.show("Pincode cannot starts with 0");
                        MandtErr = true;
                    }
                    else if (this.byId('idSoldArea').getVisible() === true && this.byId('idSoldArea').getValue() === "") {
                        sap.m.MessageToast.show("Please Enter Area to be sold");
                        MandtErr = true;
                    }
                    else if (this.byId('idMunicipleNoIn').getVisible() === true && this.byId('idMunicipleNoIn').getValue() === "") {
                        sap.m.MessageToast.show("Please Enter Municiple Number");
                        MandtErr = true;
                    }
                    else if (this.byId('idMunicipleNo').getVisible() === true && this.byId('idMunicipleNo').getSelectedKey() === "") {
                        sap.m.MessageToast.show("Please Enter Municiple Number");
                        MandtErr = true;
                    }
                    else {

                        if (Sale) {
                            var ReceipteNo = this.byId('idMunicipleNo').getSelectedKey();
                            var MarketValue = this.byId('idmPrice1').getValue();
                        }

                        else {
                            var ReceipteNo = this.byId('idMunicipleNoIn').getValue();
                            var MarketValue = this.byId('idmPrice').getValue();
                        }


                        landViewModel.oData.LandBuilding.results[slectedRowIndex].PropertyStatus = this.byId('idProperties').getSelectedKey();
                        landViewModel.oData.LandBuilding.results[slectedRowIndex].PropertyType = this.byId('idPropertyType').getSelectedKey();
                        landViewModel.oData.LandBuilding.results[slectedRowIndex].Location = this.byId('idLocation').getValue();
                        landViewModel.oData.LandBuilding.results[slectedRowIndex].Pincode = this.byId('idPincode').getValue();
                        landViewModel.oData.LandBuilding.results[slectedRowIndex].ReceipteNo = ReceipteNo;
                        landViewModel.oData.LandBuilding.results[slectedRowIndex].OwnerName = this.byId('idRegisteredd').getSelectedKey();
                        landViewModel.oData.LandBuilding.results[slectedRowIndex].Otherowner = this.byId('idotherPropOwner').getValue();
                        landViewModel.oData.LandBuilding.results[slectedRowIndex].PropertyPergentage = this.byId('idOwenership').getValue();
                        landViewModel.oData.LandBuilding.results[slectedRowIndex].SourceFunding = this.byId('idSource').getSelectedKey();
                        landViewModel.oData.LandBuilding.results[slectedRowIndex].OtherSource = this.byId('idotherFundsources').getValue();
                        landViewModel.oData.LandBuilding.results[slectedRowIndex].AreaOfLand = this.byId('idTotalArea').getValue();
                        landViewModel.oData.LandBuilding.results[slectedRowIndex].Landsaleunit = this.byId('idSoldArea').getValue();
                        landViewModel.oData.LandBuilding.results[slectedRowIndex].LandUnits = this.byId('idmeasurmentUnit').getSelectedKey();
                        landViewModel.oData.LandBuilding.results[slectedRowIndex].SalaryContribution = this.byId('idPropertyCon1').getValue();
                        landViewModel.oData.LandBuilding.results[slectedRowIndex].OtherContribution = this.byId('idPropertyCon2').getValue();
                        landViewModel.oData.LandBuilding.results[slectedRowIndex].OtherContributionName = this.byId('OtherContributionName').getValue();
                        landViewModel.oData.LandBuilding.results[slectedRowIndex].LandClasification = this.byId('idClasification').getSelectedKey();
                        landViewModel.oData.LandBuilding.results[slectedRowIndex].PurchaseDate = oFormatDate.format(this.byId('iddateofAcq').getDateValue());
                        landViewModel.oData.LandBuilding.results[slectedRowIndex].Aquired = this.byId('idAquired').getSelectedKey();
                        landViewModel.oData.LandBuilding.results[slectedRowIndex].OthersAcquired = this.byId('idotherAquiSources').getValue();
                        landViewModel.oData.LandBuilding.results[slectedRowIndex].MarketValue = MarketValue;

                        landViewModel.oData.LandBuilding.results[slectedRowIndex].SellingPrice = this.byId('idSellingPrice').getValue();
                        landViewModel.oData.LandBuilding.results[slectedRowIndex].SaleProfitLoss = this.byId('idProfitLoss').getValue();

                        landViewModel.refresh();//which will update the new record 
                        landViewModel.updateBindings()
                        this.resetForm();
                        var add = true;
                        this.onSave(add);
                        MandtErr = false;
                    }
                }
                else {
                    sap.m.MessageToast.show("Please fill all  the mandatory fields");
                    MandtErr = true;
                }

            },

            onHeldSoldChange: function (oEvent) {
                var seleteditem = this.byId('idProperties').getSelectedKey();
                this.oItem = seleteditem;
                if (seleteditem === "Sale" || seleteditem === "sold") {
                    this.byId('idLblSP').setVisible(true);
                    this.byId('idSellingPrice').setVisible(true);
                    this.byId('idLblProfitLoss').setVisible(true);
                    this.byId('idProfitLoss').setVisible(true);
                    this.byId('idMunicipleNo').setVisible(true);
                    this.byId('idLblSoldArea').setVisible(false);
                    this.byId('idSoldArea').setVisible(false);
                    this.byId('idMunicipleNoIn').setVisible(false);
                    this.byId('idAquired').setVisible(false); //(07.07.2023) Added as they need it based on selection.

                    this.byId('lblidmPrice1').setVisible(true);
                    this.byId('idmPrice1').setVisible(true);

                    this.byId('lblidmPrice').setVisible(false);
                    this.byId('idmPrice').setVisible(false);

                    Sale = true;

                    var dropdownModelMunci = new sap.ui.model.json.JSONModel();
                    dropdownModelMunci.setData([]);
                    this.getView().setModel(dropdownModelMunci, "dropdownModelMunci");


                    var aFilters1 = [];
                    aFilters1.push(new sap.ui.model.Filter("Entity", sap.ui.model.FilterOperator.EQ, "LandBuilding"));
                    aFilters1.push(new sap.ui.model.Filter("FieldName", sap.ui.model.FilterOperator.EQ, "ReceipteNo"));


                    oBackEndModel.read("/DropDownListSet", {
                        filters: aFilters1,
                        success: function (oData) {

                            sap.ui.core.BusyIndicator.hide();
                            that.getView().getModel("dropdownModelMunci").setData(oData.results);
                        },
                        error: (that._fBackEndInvocationError)
                    });


                }
                else if (seleteditem === "Purchase" || seleteditem === "held") {
                    this.byId('idLblSP').setVisible(false);
                    this.byId('idSellingPrice').setVisible(false);
                    this.byId('idSellingPrice').setValue("");
                    this.byId('idLblProfitLoss').setVisible(false);
                    this.byId('idProfitLoss').setVisible(false);
                    this.byId('idProfitLoss').setValue("");
                    this.byId('idMunicipleNo').setVisible(false);
                    this.byId('idMunicipleNoIn').setVisible(true);
                    this.byId('idLblSoldArea').setVisible(false);
                    this.byId('idSoldArea').setVisible(false);
                    this.byId('idAquired').setVisible(true); //(07.07.2023) Added as they need it based on selection.

                    this.byId('lblidmPrice1').setVisible(false);
                    this.byId('idmPrice1').setVisible(false);

                    this.byId('lblidmPrice').setVisible(true);
                    this.byId('idmPrice').setVisible(true);

                    Sale = false;

                }
            },

            onDeleteLandItem: function () {

                if (slectedRowIndex === undefined) {
                    sap.m.MessageToast.show("Please select a row to delete");
                    return;
                }

                landViewModel.oData.LandBuilding.results.splice(slectedRowIndex, 1);
                landViewModel.refresh(true);

                saveEvent = true;
                oModle.setProperty("/sEvent", true);

                slectedRowIndex = undefined;

                this.byId("idModifyBtn").setEnabled(false);
                this.byId("idDeleteItem").setEnabled(false);

                sap.m.MessageToast.show("Record deleted. Please save to confirm.");
            },


            OnPressCancel: function () {

                var oAddBtn = this.getView().byId("idAddBtn");
                var oUpdateBtn = this.getView().byId("idUpdateBtn");
                var oCancelBtn = this.getView().byId("idCancelBtn");
                var oModifyBtn = this.getView().byId("idModifyBtn");
                var oDeleteBtn = this.getView().byId("idDeleteItem");
                var oTable = this.getView().byId("idLandTable");

                oAddBtn && oAddBtn.setVisible(true);
                oUpdateBtn && oUpdateBtn.setVisible(false);
                oCancelBtn && oCancelBtn.setVisible(false);

                oModifyBtn && oModifyBtn.setEnabled(false);
                oDeleteBtn && oDeleteBtn.setEnabled(false);

                oTable && oTable.removeSelections(true);

                this.resetForm();
            },
    onRadioSelect: function (oEvent) {

    const oItem  = oEvent.getSource().getParent();
    const oTable = this.byId("idLandTable");

    oTable.removeSelections(true);
    oTable.setSelectedItem(oItem);

    slectedRowIndex = parseInt(
        oItem.getBindingContext("landViewModel")
             .getPath()
             .split("/")
             .pop(),
        10
    );

    this.byId("idModifyBtn").setEnabled(true);
    this.byId("idDeleteItem").setEnabled(true);
},

          onModifyLandTable: function () {

    if (slectedRowIndex === undefined) {
        sap.m.MessageToast.show("Please select a row to modify");
        return;
    }

    saveEvent = true;
    oModle.setProperty("/sEvent", true);
    oModle.setProperty("/editMode", true);

    const oData = landViewModel.oData.LandBuilding.results[slectedRowIndex];
    this.byId("idPropertyType").setSelectedKey(oData.PropertyType);
    this.byId("idLocation").setValue(oData.Location);
    this.byId("idPincode").setValue(oData.Pincode);

    this.byId("idRegisteredd").setSelectedKey(oData.OwnerName);
    this.byId("idotherPropOwner").setValue(oData.Otherowner);
    this.byId("idOwenership").setValue(oData.PropertyPergentage);

    this.byId("idSource").setSelectedKey(oData.SourceFunding);
    this.byId("idotherFundsources").setValue(oData.OtherSource);

    this.byId("idTotalArea").setValue(oData.AreaOfLand);
    this.byId("idSoldArea").setValue(oData.Landsaleunit);
    this.byId("idmeasurmentUnit").setSelectedKey(oData.LandUnits);

    this.byId("idPropertyCon1").setValue(oData.SalaryContribution);
    this.byId("idPropertyCon2").setValue(oData.OtherContribution);
    this.byId("OtherContributionName").setValue(oData.OtherContributionName);

    this.byId("idClasification").setSelectedKey(oData.LandClasification);
    this.byId("iddateofAcq").setValue(oData.PurchaseDate);

    this.byId("idAquired").setSelectedKey(oData.Aquired);
    this.byId("idotherAquiSources").setValue(oData.OthersAcquired);
    this.byId("idProperties").setSelectedKey(oData.PropertyStatus);
    this.oItem = oData.PropertyStatus;
    this.onHeldSoldChange();

    if (oData.PropertyStatus === "Sale") {
        Sale = true;
        this.byId("idMunicipleNo").setSelectedKey(oData.ReceipteNo);
        this.byId("idmPrice1").setValue(oData.MarketValue);
        this.byId("idSellingPrice").setValue(oData.SellingPrice);
        this.byId("idProfitLoss").setValue(oData.SaleProfitLoss);
    } else {
        Sale = false;
        this.byId("idMunicipleNoIn").setValue(oData.ReceipteNo);
        this.byId("idmPrice").setValue(oData.MarketValue);
    }
    this.byId("idAddBtn").setVisible(false);
    this.byId("idUpdateBtn").setVisible(true);
    this.byId("idCancelBtn").setVisible(true);
},
            // onTableRowSelect: function (oEvent) {

            //     //  slectedRowIndex = oEvent.getSource().getSelectedItem().sId.split("-")[8];
            //     slectedRowIndex = oEvent.getSource().getSelectedContextPaths()[0].split("/")[3];
            //     this.getView().byId("idModifyBtn").setEnabled(true);
            //     this.getView().byId("idDeleteItem").setEnabled(true);
            // },
            onDeleteFileItem: function (oEvent) {


                if (landViewModel.oData.Attachment.results.length > 0) {
                    for (var i = 0; i < landViewModel.oData.Attachment.results.length; i++) {
                        var attachFound = false;

                        if (landViewModel.oData.Attachment.results[i].FileName == oEvent.getSource().getFileName()) {
                            landViewModel.oData.Attachment.results.splice(i, 1);
                            saveEvent = true;
                            oModle.setProperty("/sEvent", saveEvent);

                        }

                    }
                }

                landViewModel.refresh();
                landViewModel.updateBindings()


            },

            onPressNext: function () {
                if (MandtErr) {
                    sap.m.MessageToast.show("Please fill all the mandatory fields");
                }
                else {
                    var add = false;
                    this.onSave(add);
                }
            },

            onSave: function (add) {
                if (this.onEnterTobeSoldValue()) {
                    return;
                }

                if (saveEvent === true) {                         // uncommented on 28.06.2023

                    this.onHeldSoldChange();
                    sap.ui.core.BusyIndicator.show();
                    //Payload for Saving a Draft 

                    for (var i = 0; i < MainData.oData.LandBuilding.results.length; i++) {
                        var dateParts = MainData.oData.LandBuilding.results[i].PurchaseDate.split("/");
                        var MfgDateInput = new Date(+dateParts[2], dateParts[1] - 1, +dateParts[0]);

                        var sMonth = Number(MfgDateInput.getMonth()) + 1;
                        var formattedDate = MfgDateInput.getFullYear() + "-" + sMonth.toString() + "-" + MfgDateInput.getDate() + "T05:30:00";

                        var reqDate = oFormatDate.parse(formattedDate);


                        MainData.oData.LandBuilding.results[i].PurchaseDate = new Date(reqDate);
                        if (MainData.oData.LandBuilding.results[i].PropertyStatus === "Purchase") {
                            MainData.oData.LandBuilding.results[i].SellingPrice = null;
                            MainData.oData.LandBuilding.results[i].SaleProfitLoss = null;
                        }
                    }

                    // landViewModel.oData[slectedRowIndex].PurchaseDate = new Date(landViewModel.oData[slectedRowIndex].PurchaseDate)
                    // MainData.oData.LandBuilding.results.push(landViewModel.oData[slectedRowIndex]);
                    MainData.oData.Status = "D";
                    MainData.oData.ChildEntity = "LandBuilding";
                    MainData.oData.Reqid = sReqId;

                    oBackEndModel.create("/HeaderSet", MainData.oData, {
                        success: function (oData) {
                            sap.ui.core.BusyIndicator.hide();
                            sap.m.MessageBox.success("Data Saved Successfully as Draft");
                            if (add) {
                                that._fGetGlobalDataSuccess(oData);
                            }
                            else {
                                var oRouter = sap.ui.core.UIComponent.getRouterFor(that);
                                oRouter.navTo("Vehical", {
                                    sPernr: sPernr,
                                    sReqId: sReqId,
                                    sBegda: FYBeg,
                                    sEndda: FYEnd
                                });

                            }

                        },

                        // success: (that._fGetSaveCallSuccess),
                        error: (that._fBackEndInvocationError)
                    });

                }

                else {                                                               // uncommented on 28.06.2023
                    var oRouter = sap.ui.core.UIComponent.getRouterFor(that);
                    oRouter.navTo("Vehical", {
                        sPernr: sPernr,
                        sReqId: sReqId,
                        sBegda: FYBeg,
                        sEndda: FYEnd
                    });
                }

            },

            // _fGetSaveCallSuccess: function (oData) {

            //     sap.ui.core.BusyIndicator.hide();
            //     sap.m.MessageBox.success("Data Saved Successfully as Draft");
            //     var oRouter = sap.ui.core.UIComponent.getRouterFor(that);
            //     oRouter.navTo("Vehical", {
            //         sPernr: sPernr,
            //         sReqId: sReqId
            //     });

            //     // that._onObjectMatched();
            //     // that.onPressClear();
            // },

            _fBackEndInvocationError: function (oData, response) {

                sap.ui.core.BusyIndicator.hide();
                var sMsg;
                if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
                    sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
                } else {
                    sMsg = oData.responseText;
                }



                sap.m.MessageBox.error(sMsg);
            },

            onPressBack: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Mainview", {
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
            onPressEar: function () {
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("Earnings", {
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
                this.byId('idLandTable').setModel(landViewModel);
            }

        });
    });
