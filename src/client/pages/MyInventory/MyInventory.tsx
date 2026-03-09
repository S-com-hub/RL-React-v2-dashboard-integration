import { Breadcrumbs, ButtonGroup } from '@mui/material';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import MyInventoryDetail from './MyInventoryDetail';
import { useSelector, useDispatch } from 'react-redux';
import { MyInventoryItemList } from '../../../redux/myInventory/myInventory.actions';
import { RootState } from "../../../redux/store";
import CustomButton from '../../../shared/components/Button/CustomButton';
import Accordian from './Accordian';
import { getUserId } from '../../../utils/InventoryFormat';
function MyInventory() {
  const dispatch = useDispatch<any>();
  const [id, setId] = useState<number>(null);
  const [name, setName] = useState<string>('');
  const [img, setImg] = useState<string>('');
  const [account, setAccount] = useState<string>('');
  const [collapseStates, setCollapseStates] = useState<{ [key: string]: boolean }>({});

  const navigate = useNavigate();

  const toggleCollapse = (key: string) => {
    setCollapseStates(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleItemClick = (id, name, account, img?) => {
    setName(name);
    setId(id);
    setImg(img);
    setAccount(account);
  };
  useEffect(() => {
    const fetchData = () => {
      dispatch(MyInventoryItemList(getUserId()));
    };

    fetchData();
  }, [dispatch]);

  const inventoryMainAccount: any = useSelector(
    (state: RootState) => state.inventory.inventoryItemList?.mainAccount
  );

  const inventoryListChildrens: any = useSelector(
    (state: RootState) => state.inventory.inventoryItemList?.childAccount?.data
  );
  useEffect(() => {
    if (inventoryListChildrens) {
      const initialStates = inventoryListChildrens.reduce((acc: any, _: any, index: number) => {
        acc[index] = true;
        return acc;
      }, {});
      setCollapseStates(initialStates);
    }
  }, [inventoryListChildrens]);
  return (
    <>
      <ButtonGroup className="roc-btn-group inventory-pickup-btn">
        <CustomButton
          className="roc-nav-link nav-order rl-dashboard-button rl-btn-primary"
          onClick={() => navigate("/pick-up")}
        >
          Pick Up New Inventory
        </CustomButton>
      </ButtonGroup>

      <Breadcrumbs aria-label="breadcrumb">
        <Link color="inherit" to={''} onClick={() => { setId(0) }}>
          <span className='my-inventory-rl inventory-breadcrumb' >Inventory</span>
        </Link>
        {name && id &&
          <Link color="inherit" to={''}>
            <span className='my-inventory-rl inventory-breadcrumb'>{name.split(' ')[0]}</span>
          </Link>
        }
      </Breadcrumbs>

      {!id && inventoryMainAccount && inventoryMainAccount.length > 0 && (
        <Accordian
          title={inventoryMainAccount[0]?.customerName}
          items={inventoryMainAccount}
          isCollapsed={collapseStates['mainAccount']}
          toggleCollapse={() => toggleCollapse('mainAccount')}
          handleItemClick={handleItemClick}
          account={'mainAccount'}
        />
      )}

      {!id && inventoryListChildrens && inventoryListChildrens.length > 0 && (
        inventoryListChildrens.map((inventoryListChild, index) => (
          <Accordian
            key={index}
            title={inventoryListChild[0]?.customerName}
            items={inventoryListChild}
            isCollapsed={collapseStates[index]}
            toggleCollapse={() => toggleCollapse(index.toString())}
            handleItemClick={handleItemClick}
            account={'childAccount'}
          />
        ))
      )}

      {id &&
        <MyInventoryDetail
          id={id}
          img={img}
          account={account}
        />
      }
    </>
  );
}

export default MyInventory;
